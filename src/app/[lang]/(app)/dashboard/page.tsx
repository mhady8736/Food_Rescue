// /dashboard: one page, three views (donor / receiver / admin), picked from the logged-in
// user's role. Not logged in -> /login. Everything is read live, behind <Suspense>.
import {
  ArrowRight,
  Check,
  MapPin,
  Navigation,
  Phone,
  BellRing,
  CalendarCheck,
  CalendarDays,
  Clock,
  EyeOff,
  Gauge,
  HandHeart,
  Hourglass,
  Leaf,
  MailWarning,
  MapPinned,
  Minus,
  Package,
  PackageCheck,
  Pencil,
  Plus,
  ShieldCheck,
  ShoppingBasket,
  Star,
  Store,
  Timer,
  TrendingDown,
  TrendingUp,
  Users,
  UserX,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { DonationCard } from "@/components/DonationCard";
import { DonationPhoto } from "@/components/DonationPhoto";
import { StatusBadge } from "@/components/StatusBadge";
import { button } from "@/components/ui/button";
import { Container } from "@/components/ui/Container";
import { EmptyState } from "@/components/ui/EmptyState";
import { card, noArrow, sectionTitle } from "@/components/ui/styles";
import { fmt, plural } from "@/i18n/core";
import { getI18n, pageTitle } from "@/i18n/server";
import { getCurrentUser } from "@/lib/auth";
import { listDonationsQuery } from "@/lib/donation-rules";
import { NEARBY_KM } from "@/lib/notifications";
import { getDonorDashboard, getReceiverDashboard } from "@/lib/stats";
import { getAdminAnalytics } from "@/lib/admin-analytics";
import { APP_TIME_ZONE, expiresSoon } from "@/i18n/format";
import { cairoDay } from "@/lib/impact";
import { PickupsPerDayChart, StackedBarsChart, TwoLinesChart } from "@/components/charts/LazyCharts";
import { ReservationActions } from "../reservations/ReservationActions";
import { NearbyLocation } from "./NearbyLocation";
import { DonationsMapLazy } from "@/components/map/MapLoaders";
import type { DonationMarker } from "@/components/map/DonationsMap";

export async function generateMetadata(): Promise<Metadata> {
  return { title: await pageTitle("dashboard") };
}

type SearchParams = PageProps<"/[lang]/dashboard">["searchParams"];
type User = NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>;

const Forward = () => <ArrowRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden />;

export default function DashboardPage({ searchParams }: PageProps<"/[lang]/dashboard">) {
  return (
    <main className="flex-1 pb-16">
      <Suspense fallback={<DashboardSkeleton />}>
        <Dashboard searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Dashboard({ searchParams }: { searchParams: SearchParams }) {
  const [{ t }, user, query] = await Promise.all([getI18n(), getCurrentUser(), searchParams]);
  if (!user) redirect("/login");

  const intro =
    user.role === "donor"
      ? t.dashboard.donorIntro
      : user.role === "receiver"
        ? t.dashboard.receiverIntro
        : t.adminDash.intro;
  const { f } = await getI18n();
  const now = new Date();
  // Greeting by the hour in Cairo (the app's time zone).
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone: APP_TIME_ZONE }).format(now),
  );
  const greeting =
    hour >= 5 && hour < 12
      ? t.dashboard.greeting.morning
      : hour >= 12 && hour < 17
        ? t.dashboard.greeting.afternoon
        : t.dashboard.greeting.evening;

  return (
    <>
      <Container className="pt-8 sm:pt-10">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-xs font-semibold tracking-[0.08em] text-muted uppercase">
              <CalendarDays className="h-4 w-4" aria-hidden />
              {f.day(cairoDay(now), "long")} · {t.dashboard.title}
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              {fmt(greeting, { name: user.name })}
            </h1>
            {intro && <p className="mt-2 max-w-2xl text-muted">{intro}</p>}
          </div>
          {/* phones: the top bar has no room for this button, so it is here */}
          {user.role === "donor" && (
            <Link href="/donations/new" className={button("primary", "md", "sm:hidden")}>
              <Plus className="h-4 w-4" aria-hidden />
              {t.dashboard.addDonation.replace(/^\+\s*/, "")}
            </Link>
          )}
        </header>
      </Container>
      <Container className="pt-8">
        {user.role === "donor" && <DonorView user={user} tab={typeof query.tab === "string" ? query.tab : undefined} />}
        {user.role === "receiver" && <ReceiverView user={user} query={query} />}
        {user.role === "admin" && <AdminView />}
      </Container>
    </>
  );
}

// ---------- shared pieces

function SectionHead({ title, link, id }: { title: string; link?: { href: string; label: string }; id?: string }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-2">
      <h2 id={id} className={sectionTitle}>
        {title}
      </h2>
      {link && (
        <Link
          href={link.href}
          className="inline-flex items-center gap-1 text-sm font-semibold text-forest hover:underline"
        >
          {noArrow(link.label)}
          <Forward />
        </Link>
      )}
    </div>
  );
}

// ---------- donor

const DONOR_TABS = ["available", "reserved", "completed", "expired"] as const;

/** One number card (design: icon in a soft circle in the corner, big number, small note). */
function DashStat({
  label,
  value,
  icon: Icon,
  note,
  tone = "mint",
  highlight = false,
}: {
  label: string;
  value: React.ReactNode;
  icon: React.ComponentType<{ className?: string }>;
  note?: React.ReactNode;
  tone?: "mint" | "amber" | "dark";
  highlight?: boolean;
}) {
  const dark = tone === "dark";
  return (
    <div
      className={`relative overflow-hidden p-5 ${dark ? "rounded-[20px] bg-primary text-white shadow-lift" : card} ${highlight ? "ring-2 ring-accent/50" : ""}`}
    >
      <span
        aria-hidden
        className={`absolute -inset-e-6 -top-6 flex h-24 w-24 items-end justify-start rounded-full p-6 ${
          dark
            ? "bg-white/10 text-mint"
            : tone === "amber"
              ? "bg-accent-soft/60 text-accent-ink"
              : "bg-mint/50 text-mint-ink"
        }`}
      >
        <Icon className="h-5 w-5" />
      </span>
      <dl className="flex flex-col">
        <dt className={`pe-16 text-sm ${dark ? "text-white/70" : "text-muted"}`}>{label}</dt>
        <dd className={`mt-6 font-heading text-4xl font-semibold tracking-tight ${dark ? "text-white" : "text-ink"}`}>
          {value}
        </dd>
        {note && <dd className="mt-1.5 text-xs">{note}</dd>}
      </dl>
    </div>
  );
}

async function DonorView({ user, tab }: { user: User; tab?: string }) {
  const { t, f, locale } = await getI18n();
  const now = new Date();
  const data = await getDonorDashboard(user, now);
  const expiringSoon = data.donations.filter((d) => d.status === "available" && expiresSoon(d.expiryTime, now)).length;
  const last30 = data.pickupsPerDay.reduce((sum, d) => sum + d.count, 0);
  const activeTab = (DONOR_TABS as readonly string[]).includes(tab ?? "") ? tab! : null;
  const shown = activeTab ? data.donations.filter((d) => d.status === activeTab) : data.donations;
  const countOf = (status: string) => data.donations.filter((d) => d.status === status).length;

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <DashStat
          label={t.dashboard.stats.activeDonations}
          value={f.number(data.activeDonations)}
          icon={Store}
          note={
            expiringSoon > 0 && (
              <span className="inline-flex items-center gap-1 font-medium text-danger">
                <span className="h-1.5 w-1.5 rounded-full bg-danger" aria-hidden />
                {plural(locale, t.dashboard.expiringSoon, expiringSoon)}
              </span>
            )
          }
        />
        <DashStat
          label={t.dashboard.stats.completedPickups}
          value={f.number(data.completedPickups)}
          icon={PackageCheck}
        />
        <DashStat
          label={t.dashboard.stats.waitingConfirm}
          value={f.number(data.waitingConfirm)}
          icon={BellRing}
          tone="amber"
          highlight={data.waitingConfirm > 0}
          note={
            data.waitingConfirm > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-2 py-0.5 font-semibold text-accent-ink">
                {t.dashboard.needsAction}
              </span>
            )
          }
        />
        <DashStat
          label={t.dashboard.rating}
          icon={Star}
          tone="amber"
          value={
            user.ratingCount > 0 ? (
              <>
                {f.number(Number(user.ratingAverage.toFixed(1)))}
                <span className="ms-1 text-base font-normal text-muted">/ {f.number(5)}</span>
              </>
            ) : (
              "–"
            )
          }
          note={
            <span className="text-muted">
              {user.ratingCount > 0
                ? plural(locale, t.dashboard.ratingBasedOn, user.ratingCount)
                : t.dashboard.noRatingYet}
            </span>
          }
        />
      </div>

      {/* reservations waiting for this donor: confirm or cancel right here */}
      {data.pending.length > 0 && (
        <section aria-labelledby="pending-title" className={`mt-8 p-5 sm:p-6 ${card}`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="pending-title" className="flex items-center gap-2 text-lg font-semibold text-ink">
              <span className="h-2.5 w-2.5 rounded-full bg-accent" aria-hidden />
              {plural(locale, t.dashboard.pendingTitle, data.pending.length)}
            </h2>
            <Link
              href="/reservations"
              className="inline-flex items-center gap-1 text-sm font-semibold text-secondary hover:text-primary"
            >
              {noArrow(t.dashboard.manageReservations)}
              <Forward />
            </Link>
          </div>
          <p className="mt-1 text-sm text-muted">{t.dashboard.pendingText}</p>
          <ul className="mt-5 grid gap-4 md:grid-cols-2">
            {data.pending.slice(0, 4).map((r) => (
              <li key={r.id} className="flex flex-col gap-3 rounded-2xl bg-surface p-4">
                <div className="flex items-start justify-between gap-2">
                  <p className="min-w-0 font-semibold text-ink">
                    <bdi>{r.otherPerson.name}</bdi>
                  </p>
                  <span className="shrink-0 text-xs text-muted">{f.timeAgo(r.reservedAt, now)}</span>
                </div>
                <Link
                  href={`/donations/${r.donation.id}`}
                  className="text-sm text-muted hover:text-primary hover:underline"
                >
                  {f.quantityOf(r.donation.quantity, r.donation.unit, r.donation.foodType)}
                </Link>
                <p className="flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm">
                  <Clock className="h-4 w-4 shrink-0 text-muted" aria-hidden />
                  <span className="sr-only">{t.donation.pickupWindow}: </span>
                  {f.pickupWindow(r.donation.pickupStart, r.donation.pickupEnd)}
                </p>
                <ReservationActions reservationId={r.id} status={r.status} myRole="donor" />
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        {/* pickups per day */}
        <section aria-labelledby="chart-title" className={`p-5 sm:p-6 ${card}`}>
          <h2 id="chart-title" className="text-lg font-semibold text-ink">
            {t.dashboard.chartTitle}
          </h2>
          <p className="text-sm text-muted">{t.dashboard.chartText}</p>
          {last30 === 0 ? (
            <p className="mt-4 rounded-2xl border border-dashed border-forest/20 bg-cream px-6 py-12 text-center text-sm text-muted">
              {t.impact.perDayEmpty}
            </p>
          ) : (
            <>
              <p className="mt-4 inline-flex rounded-2xl bg-surface px-4 py-2 text-sm">
                {plural(locale, t.impact.perDayTotal, last30)}
              </p>
              <div className="mt-4" aria-hidden>
                <PickupsPerDayChart data={data.pickupsPerDay.map((d) => ({ ...d, label: f.day(d.date) }))} />
              </div>
            </>
          )}
          <table className="sr-only">
            <caption>{t.dashboard.chartTitle}</caption>
            <thead>
              <tr>
                <th scope="col">{t.impact.tableDay}</th>
                <th scope="col">{t.impact.tableCount}</th>
              </tr>
            </thead>
            <tbody>
              {data.pickupsPerDay.map((d) => (
                <tr key={d.date}>
                  <td>{f.day(d.date, "long")}</td>
                  <td>{f.number(d.count)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {/* rescued so far, one line per unit */}
        <section
          aria-labelledby="impact-title"
          className="relative overflow-hidden rounded-[20px] bg-primary p-6 text-white shadow-lift"
        >
          <div aria-hidden className="absolute -inset-e-16 -top-16 h-48 w-48 rounded-full bg-forest" />
          <div className="relative">
            <h2
              id="impact-title"
              className="flex items-center justify-between text-xs font-semibold tracking-widest text-mint uppercase"
            >
              {t.dashboard.impactTitle}
              <Leaf className="h-5 w-5" aria-hidden />
            </h2>
            <p className="mt-6 font-heading text-6xl font-semibold tracking-tight">{f.number(data.completedPickups)}</p>
            <p className="mt-1 text-sm text-white/70">{t.dashboard.stats.completedPickups}</p>
            <p className="mt-6 text-xs text-white/60">{t.dashboard.impactText}</p>
            {data.rescuedByUnit.length === 0 ? (
              <p className="mt-3 rounded-2xl bg-white/10 p-4 text-sm text-white/75">{t.dashboard.impactEmpty}</p>
            ) : (
              <ul className="mt-3 grid grid-cols-2 gap-2">
                {data.rescuedByUnit.map((r) => (
                  <li key={r.unit} className="rounded-2xl bg-white/10 p-3">
                    <p className="font-heading text-xl font-semibold">{f.quantity(r.quantity, r.unit)}</p>
                    <p className="text-xs text-white/60">{plural(locale, t.impact.fromPickups, r.pickups)}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>

      {/* my donations, with status tabs */}
      <section aria-labelledby="mine-title" className={`mt-8 p-5 sm:p-6 ${card}`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="mine-title" className="text-lg font-semibold text-ink">
            {t.dashboard.myDonations}
          </h2>
          {data.donations.length > 0 && (
            <nav aria-label={t.dashboard.tabsLabel} className="-mx-1 overflow-x-auto px-1">
              <ul className="flex gap-1 rounded-full bg-surface p-1">
                {[null, ...DONOR_TABS].map((key) => {
                  const on = key === activeTab;
                  const n = key ? countOf(key) : data.donations.length;
                  return (
                    <li key={key ?? "all"}>
                      <Link
                        href={key ? `/dashboard?tab=${key}` : "/dashboard"}
                        scroll={false}
                        aria-current={on ? "page" : undefined}
                        className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${on ? "bg-white text-primary shadow-sm" : "text-muted hover:text-primary"}`}
                      >
                        {key ? f.status(key) : t.dashboard.tabAll} ({f.number(n)})
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          )}
        </div>

        {data.donations.length === 0 ? (
          <EmptyState
            className="mt-4"
            icon={HandHeart}
            title={t.dashboard.noDonationsTitle}
            text={t.dashboard.noDonationsText}
            action={
              <Link href="/donations/new" className={button("primary", "md")}>
                <Plus className="h-4 w-4" aria-hidden />
                {t.dashboard.postFirst}
              </Link>
            }
          />
        ) : shown.length === 0 ? (
          <p className="mt-6 rounded-2xl bg-surface px-4 py-8 text-center text-sm text-muted">
            {t.dashboard.noneInTab}
          </p>
        ) : (
          <ul className="mt-5 flex flex-col gap-3">
            {shown.map((d) => (
              <li
                key={d.id}
                className="relative flex flex-wrap items-center gap-4 rounded-2xl bg-surface p-3 transition-colors hover:bg-surface-high sm:flex-nowrap"
              >
                <DonationPhoto
                  imageFile={d.imageFile}
                  foodType={d.foodType}
                  alt=""
                  className="h-16 w-16 shrink-0 rounded-xl"
                  iconClass="text-2xl"
                  size="thumb"
                />
                <div className="min-w-0 flex-1">
                  {/* the title link covers the whole row (after:absolute); the edit button sits above it */}
                  <Link
                    href={`/donations/${d.id}`}
                    className="font-semibold text-ink after:absolute after:inset-0 after:rounded-2xl hover:text-secondary"
                  >
                    {f.quantity(d.quantity, d.unit)} · {f.food(d.foodType)}
                  </Link>
                  <p dir="auto" className="mt-0.5 line-clamp-1 text-sm text-muted ltr:text-left rtl:text-right">
                    {d.description}
                  </p>
                  <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden />
                      {f.pickupWindow(d.pickupStart, d.pickupEnd)}
                    </span>
                    {d.status === "available" && (
                      <span
                        className={`inline-flex items-center gap-1 ${expiresSoon(d.expiryTime, now) ? "font-semibold text-danger" : ""}`}
                      >
                        <Timer className="h-3.5 w-3.5 shrink-0" aria-hidden />
                        {f.expiresIn(d.expiryTime, now)}
                      </span>
                    )}
                    <span>{fmt(t.dashboard.posted, { time: f.timeAgo(d.createdAt, now) })}</span>
                  </p>
                </div>
                {/* phones: on its own line under the text */}
                <div className="flex items-center gap-2 max-sm:w-full max-sm:ps-20">
                  <StatusBadge status={d.status} />
                  {d.status === "available" && (
                    <Link
                      href={`/donations/${d.id}/edit`}
                      aria-label={`${t.donation.edit}: ${f.quantityOf(d.quantity, d.unit, d.foodType)}`}
                      title={t.donation.edit}
                      className="relative z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white text-muted shadow-sm hover:text-primary"
                    >
                      <Pencil className="h-4 w-4" aria-hidden />
                    </Link>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

// ---------- receiver

async function ReceiverView({ user, query }: { user: User; query: Awaited<SearchParams> }) {
  const { t, f } = await getI18n();

  // Location: the browser's (put in the URL by <NearbyLocation>), else the saved one, else none.
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const fromUrl = listDonationsQuery.safeParse({ lat: one(query.lat), lng: one(query.lng) });
  let location: { lat: number; lng: number } | null = null;
  let source: "browser" | "saved" | "none" = "none";
  if (fromUrl.success && fromUrl.data.lat !== undefined && fromUrl.data.lng !== undefined) {
    location = { lat: fromUrl.data.lat, lng: fromUrl.data.lng };
    source = "browser";
  } else if (user.lat !== null && user.lng !== null) {
    location = { lat: user.lat, lng: user.lng };
    source = "saved";
  }

  const data = await getReceiverDashboard(user, location);
  const now = new Date();
  const confirmed = data.active.filter((r) => r.status === "confirmed").length;
  const pending = data.active.length - confirmed;
  const markers: DonationMarker[] = data.nearest.map((d) => ({
    id: d.id,
    lat: d.lat,
    lng: d.lng,
    food: f.food(d.foodType),
    quantity: f.quantity(d.quantity, d.unit),
    expires: f.expiresIn(d.expiryTime, now),
    soon: expiresSoon(d.expiryTime, now),
    foodType: d.foodType,
    imageFile: d.imageFile,
  }));

  return (
    <>
      <div className="grid gap-3 sm:grid-cols-3 sm:gap-4">
        <DashStat
          tone="dark"
          label={t.dashboard.stats.activeReservations}
          value={f.number(data.activeReservations)}
          icon={CalendarCheck}
          note={
            data.activeReservations > 0 && (
              <span className="text-white/75">
                {fmt(t.dashboard.activeBreakdown, { confirmed: f.number(confirmed), pending: f.number(pending) })}
              </span>
            )
          }
        />
        <DashStat
          label={t.dashboard.stats.completedPickups}
          value={f.number(data.completedPickups)}
          icon={PackageCheck}
        />
        <DashStat
          label={location ? fmt(t.dashboard.stats.nearYou, { km: NEARBY_KM }) : t.dashboard.stats.availableNow}
          value={f.number(data.nearbyCount)}
          icon={MapPinned}
          tone="amber"
        />
      </div>

      {/* my active reservations, with where each one stands */}
      <section aria-labelledby="active-title" className="mt-10">
        <SectionHead
          id="active-title"
          title={t.dashboard.myReservations}
          link={data.active.length > 0 ? { href: "/reservations", label: t.dashboard.viewReservations } : undefined}
        />
        {data.active.length === 0 ? (
          <EmptyState
            className="mt-4"
            icon={CalendarCheck}
            title={t.dashboard.noReservationsTitle}
            text={t.dashboard.noReservationsText}
          />
        ) : (
          <ul className="mt-4 grid gap-4 lg:grid-cols-2">
            {data.active.map((r) => {
              const steps = [
                t.dashboard.progress.reserved,
                t.dashboard.progress.confirmed,
                t.dashboard.progress.pickedUp,
              ];
              const reached = r.status === "confirmed" ? 2 : 1; // completed ones are not "active"
              return (
                <li key={r.id} className={`flex flex-col gap-4 p-5 ${card}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-mint font-heading font-bold text-mint-ink"
                        aria-hidden
                      >
                        {r.otherPerson.name.trim().charAt(0).toUpperCase()}
                      </span>
                      <p className="min-w-0 truncate font-semibold text-ink">
                        <bdi>{r.otherPerson.name}</bdi>
                      </p>
                    </div>
                    <StatusBadge status={r.status} />
                  </div>

                  <Link href={`/donations/${r.donation.id}`} className="group flex gap-3 rounded-2xl bg-surface p-3">
                    <DonationPhoto
                      imageFile={r.donation.imageFile}
                      foodType={r.donation.foodType}
                      alt=""
                      className="h-14 w-14 shrink-0 rounded-xl"
                      iconClass="text-2xl"
                      size="thumb"
                    />
                    <div className="min-w-0">
                      <p className="font-semibold text-ink group-hover:text-secondary">
                        {f.quantityOf(r.donation.quantity, r.donation.unit, r.donation.foodType)}
                      </p>
                      <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
                        <Clock className="h-4 w-4 shrink-0" aria-hidden />
                        {f.pickupWindow(r.donation.pickupStart, r.donation.pickupEnd)}
                      </p>
                    </div>
                  </Link>

                  {/* progress: reserved -> confirmed -> picked up */}
                  <div>
                    <p className="sr-only">
                      {t.dashboard.progressLabel}: {steps[reached - 1]}
                    </p>
                    <ol aria-hidden className="grid grid-cols-3 gap-2">
                      {steps.map((label, i) => (
                        <li key={label}>
                          <span
                            className={`block h-1.5 rounded-full ${i < reached ? "bg-secondary" : i === reached ? "bg-accent" : "bg-surface-high"}`}
                          />
                          <span
                            className={`mt-1.5 flex items-center gap-1 text-xs ${i < reached ? "font-medium text-secondary" : "text-muted"}`}
                          >
                            {i < reached && <Check className="h-3 w-3" strokeWidth={3} />}
                            {label}
                          </span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  <p className="flex items-start gap-2 text-sm text-muted">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                    <bdi>{r.donation.address}</bdi>
                  </p>

                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={`https://www.google.com/maps/dir/?api=1&destination=${r.donation.lat},${r.donation.lng}`}
                      target="_blank"
                      rel="noreferrer"
                      className={button("primary", "sm")}
                    >
                      <Navigation className="h-4 w-4" aria-hidden />
                      {t.donation.getDirections}
                    </a>
                    {r.otherPerson.phone && (
                      <a href={`tel:${r.otherPerson.phone}`} className={button("ghost", "sm", "bg-surface")}>
                        <Phone className="h-4 w-4" aria-hidden />
                        <span dir="ltr">{r.otherPerson.phone}</span>
                        <span className="sr-only">{t.dashboard.callDonor}</span>
                      </a>
                    )}
                    <div className="ms-auto">
                      <ReservationActions reservationId={r.id} status={r.status} myRole="receiver" />
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* food near me: map + list */}
      <section aria-labelledby="near-title" className="mt-10">
        <SectionHead
          title={location ? t.dashboard.nearestTitle : t.dashboard.availableTitle}
          link={{ href: "/donations", label: t.dashboard.browseAll }}
          id="near-title"
        />
        <p className="mt-1 text-sm text-muted">{t.dashboard.nearSubtitle}</p>
        <NearbyLocation source={source} />
        {data.nearest.length === 0 ? (
          <EmptyState
            className="mt-4"
            icon={ShoppingBasket}
            title={t.dashboard.noFoodTitle}
            text={t.dashboard.noFoodText}
            action={
              <Link href="/donations" className={button("primary", "md")}>
                {t.dashboard.browseFood}
              </Link>
            }
          />
        ) : (
          <div className="mt-4 grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <div className="h-80 overflow-hidden rounded-[20px] shadow-card lg:sticky lg:top-28 lg:h-120">
              <DonationsMapLazy markers={markers} user={location} fitAll />
            </div>
            <div className="flex flex-col gap-4">
              {data.nearest.map((d) => (
                <DonationCard key={d.id} donation={d} now={now} layout="row" />
              ))}
            </div>
          </div>
        )}
      </section>
    </>
  );
}

// ---------- admin

type Week = { current: number; previous: number };

/** "3 in the last 7 days" + "+12% vs the 7 days before" (arrow + words, never colour alone). */
async function WeekTrend({ week, dark = false }: { week: Week; dark?: boolean }) {
  const { t, f } = await getI18n();
  const { current, previous } = week;
  const good = dark ? "text-mint" : "text-forest";
  const bad = dark ? "text-[#ffb4a8]" : "text-danger";
  let text = t.adminDash.same;
  let Icon = Minus;
  let tone = dark ? "text-white/70" : "text-muted";
  if (previous === 0) {
    if (current > 0) {
      text = t.adminDash.newSince;
      Icon = TrendingUp;
      tone = good;
    }
  } else if (current !== previous) {
    const up = current > previous;
    const pct = Math.round((Math.abs(current - previous) / previous) * 100);
    text = fmt(up ? t.adminDash.up : t.adminDash.down, { pct: f.number(pct) });
    Icon = up ? TrendingUp : TrendingDown;
    tone = up ? good : bad;
  }
  return (
    <span className="flex flex-col gap-0.5">
      <span className={dark ? "text-white/80" : "text-ink"}>
        {fmt(t.adminDash.lastWeek, { count: f.number(current) })}
      </span>
      <span className={`inline-flex items-center gap-1 font-semibold ${tone}`}>
        <Icon className="h-3.5 w-3.5 shrink-0 rtl:-scale-x-100" aria-hidden />
        {text}
      </span>
    </span>
  );
}

/** Legend for a two-series chart: a colour swatch, the series name, and its 30-day total. */
function SeriesLegend({ items }: { items: { name: string; color: string; total: string }[] }) {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
      {items.map((s) => (
        <li key={s.name} className="flex items-center gap-2">
          <span aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ background: s.color }} />
          <span className="text-muted">{s.name}</span>
          <span className="font-semibold text-ink">{s.total}</span>
        </li>
      ))}
    </ul>
  );
}

const SERIES_A = "#2f855a";
const SERIES_B = "#dd8a2e";
const STATUS_ORDER = ["available", "reserved", "completed", "expired", "removed"] as const;

async function AdminView() {
  const { t, f } = await getI18n();
  const now = new Date();
  const a = await getAdminAnalytics(now);
  const sumOf = (k: "donations" | "pickups" | "donors" | "receivers") => a.perDay.reduce((n, d) => n + d[k], 0);
  const activity = a.perDay.map((d) => ({ label: f.day(d.date), a: d.donations, b: d.pickups }));
  const signups = a.perDay.map((d) => ({ label: f.day(d.date), a: d.donors, b: d.receivers }));
  const rate = a.reservations.completedRate;
  const statusMax = Math.max(1, ...STATUS_ORDER.map((s) => a.donations.byStatus[s] ?? 0));

  const attention = [
    {
      label: t.adminDash.pendingRes,
      value: a.reservations.byStatus.pending ?? 0,
      icon: Hourglass,
      href: "/admin?tab=donations&status=reserved",
    },
    { label: t.adminDash.unverified, value: a.users.unverified, icon: MailWarning, href: "/admin?tab=users" },
    { label: t.adminDash.suspended, value: a.users.suspended, icon: UserX, href: "/admin?tab=users" },
    {
      label: t.adminDash.removed,
      value: a.donations.byStatus.removed ?? 0,
      icon: EyeOff,
      href: "/admin?tab=donations&status=removed",
    },
  ];

  return (
    <div className="flex flex-col gap-8">
      {/* headline numbers */}
      <section
        aria-label={t.adminDash.eyebrow}
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4"
      >
        <DashStat
          label={t.adminDash.kpi.users}
          value={f.number(a.users.total)}
          icon={Users}
          tone="dark"
          note={
            <span className="flex flex-col gap-1.5">
              <span className="text-white/70">
                {fmt(t.adminDash.usersSplit, {
                  donors: f.number(a.users.donors),
                  receivers: f.number(a.users.receivers),
                  admins: f.number(a.users.admins),
                })}
              </span>
              <WeekTrend week={a.users.week} dark />
            </span>
          }
        />
        <DashStat
          label={t.adminDash.kpi.donations}
          value={f.number(a.donations.total)}
          icon={Package}
          note={<WeekTrend week={a.donations.week} />}
        />
        <DashStat
          label={t.adminDash.kpi.pickups}
          value={f.number(a.pickups.total)}
          icon={PackageCheck}
          note={<WeekTrend week={a.pickups.week} />}
        />
        <DashStat
          label={t.adminDash.kpi.rate}
          value={rate === null ? "—" : `${f.number(Math.round(rate * 100))}%`}
          icon={Gauge}
          tone="amber"
          note={
            <span className="flex flex-col gap-2">
              {rate !== null && (
                <span aria-hidden className="block h-1.5 overflow-hidden rounded-full bg-surface-high">
                  <span
                    className="block h-full rounded-full bg-forest"
                    style={{ width: `${Math.round(rate * 100)}%` }}
                  />
                </span>
              )}
              <span className="text-muted">
                {rate === null
                  ? t.adminDash.rateNone
                  : fmt(t.adminDash.rateNote, {
                      completed: f.number(a.pickups.total),
                      finished: f.number(a.reservations.finished),
                    })}
              </span>
            </span>
          }
        />
      </section>

      {/* what needs a look */}
      <section aria-labelledby="attention-title">
        <h2 id="attention-title" className="text-xs font-semibold tracking-widest text-muted uppercase">
          {t.adminDash.attentionTitle}
        </h2>
        <ul className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {attention.map(({ label, value, icon: Icon, href }) => (
            <li key={label}>
              <Link href={href} className={`${card} flex items-center gap-3 p-4 transition-shadow hover:shadow-lift`}>
                <span
                  aria-hidden
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    value > 0 ? "bg-accent-soft text-accent-ink" : "bg-mint/50 text-mint-ink"
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1 text-sm text-muted">{label}</span>
                <span className={`font-heading text-2xl font-semibold ${value > 0 ? "text-accent-ink" : "text-ink"}`}>
                  {f.number(value)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* activity chart + donations by status */}
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <section aria-labelledby="activity-title" className={`${card} p-5 sm:p-6`}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 id="activity-title" className={sectionTitle}>
                {t.adminDash.activityTitle}
              </h2>
              <p className="mt-1 text-sm text-muted">{t.adminDash.activityText}</p>
            </div>
            <SeriesLegend
              items={[
                { name: t.adminDash.seriesDonations, color: SERIES_A, total: f.number(sumOf("donations")) },
                { name: t.adminDash.seriesPickups, color: SERIES_B, total: f.number(sumOf("pickups")) },
              ]}
            />
          </div>
          <div className="mt-5" aria-hidden>
            <TwoLinesChart data={activity} names={[t.adminDash.seriesDonations, t.adminDash.seriesPickups]} />
          </div>
          <div className="sr-only">
            <table>
              <caption>{t.adminDash.activityTitle}</caption>
              <thead>
                <tr>
                  <th scope="col">{t.adminDash.tableDay}</th>
                  <th scope="col">{t.adminDash.seriesDonations}</th>
                  <th scope="col">{t.adminDash.seriesPickups}</th>
                </tr>
              </thead>
              <tbody>
                {a.perDay.map((d) => (
                  <tr key={d.date}>
                    <td>{f.day(d.date, "long")}</td>
                    <td>{f.number(d.donations)}</td>
                    <td>{f.number(d.pickups)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section aria-labelledby="status-title" className={`${card} p-5 sm:p-6`}>
          <h2 id="status-title" className={sectionTitle}>
            {t.adminDash.statusTitle}
          </h2>
          <p className="mt-1 text-sm text-muted">{t.adminDash.statusText}</p>
          <ul className="mt-5 flex flex-col gap-4">
            {STATUS_ORDER.map((s) => {
              const n = a.donations.byStatus[s] ?? 0;
              const pct = a.donations.total > 0 ? Math.round((n / a.donations.total) * 100) : 0;
              return (
                <li key={s}>
                  <div className="flex items-baseline justify-between gap-2 text-sm">
                    <span className="text-ink">{f.status(s)}</span>
                    <span className="text-muted">
                      <span className="font-semibold text-ink">{f.number(n)}</span> · {f.number(pct)}%
                    </span>
                  </div>
                  <div aria-hidden className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface-high">
                    <div className="h-full rounded-full bg-forest" style={{ width: `${(n / statusMax) * 100}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      {/* new accounts + most active donors */}
      <div className="grid gap-5 xl:grid-cols-2">
        <section aria-labelledby="signups-title" className={`${card} p-5 sm:p-6`}>
          <h2 id="signups-title" className={sectionTitle}>
            {t.adminDash.signupsTitle}
          </h2>
          <div className="mt-3">
            <SeriesLegend
              items={[
                { name: t.adminDash.seriesDonors, color: SERIES_A, total: f.number(sumOf("donors")) },
                { name: t.adminDash.seriesReceivers, color: SERIES_B, total: f.number(sumOf("receivers")) },
              ]}
            />
          </div>
          <div className="mt-5" aria-hidden>
            <StackedBarsChart data={signups} names={[t.adminDash.seriesDonors, t.adminDash.seriesReceivers]} />
          </div>
          <div className="sr-only">
            <table>
              <caption>{t.adminDash.signupsTitle}</caption>
              <thead>
                <tr>
                  <th scope="col">{t.adminDash.tableDay}</th>
                  <th scope="col">{t.adminDash.seriesDonors}</th>
                  <th scope="col">{t.adminDash.seriesReceivers}</th>
                </tr>
              </thead>
              <tbody>
                {a.perDay.map((d) => (
                  <tr key={d.date}>
                    <td>{f.day(d.date, "long")}</td>
                    <td>{f.number(d.donors)}</td>
                    <td>{f.number(d.receivers)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section aria-labelledby="top-title" className={`${card} p-5 sm:p-6`}>
          <h2 id="top-title" className={sectionTitle}>
            {t.adminDash.topTitle}
          </h2>
          <p className="mt-1 text-sm text-muted">{t.adminDash.topText}</p>
          {a.topDonors.length === 0 ? (
            <p className="mt-6 text-sm text-muted">{t.adminDash.topEmpty}</p>
          ) : (
            <table className="mt-4 w-full text-sm">
              <thead>
                <tr className="border-b border-line text-xs tracking-wider text-muted uppercase">
                  <th scope="col" className="py-2 text-start font-semibold">
                    {t.adminDash.donorCol}
                  </th>
                  <th scope="col" className="py-2 text-end font-semibold">
                    {t.adminDash.pickupsCol}
                  </th>
                  <th scope="col" className="py-2 text-end font-semibold">
                    {t.adminDash.ratingCol}
                  </th>
                </tr>
              </thead>
              <tbody>
                {a.topDonors.map((d, i) => (
                  <tr key={d.id} className="border-b border-line/60 last:border-0">
                    <td className="py-3">
                      <span className="flex items-center gap-3">
                        <span
                          aria-hidden
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                            i === 0 ? "bg-accent text-primary" : "bg-mint/60 text-mint-ink"
                          }`}
                        >
                          {f.number(i + 1)}
                        </span>
                        <bdi className="truncate font-medium text-ink">{d.name}</bdi>
                      </span>
                    </td>
                    <td className="py-3 text-end font-semibold text-ink">{f.number(d.pickups)}</td>
                    <td className="py-3 text-end text-muted">
                      {d.ratingCount > 0 ? (
                        <span className="inline-flex items-center gap-1">
                          <Star className="h-3.5 w-3.5 fill-accent text-accent" aria-hidden />
                          {f.number(Math.round(d.ratingAverage * 10) / 10)}
                        </span>
                      ) : (
                        "—"
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>

      {/* latest accounts + latest donations */}
      <div className="grid gap-5 xl:grid-cols-2">
        <section aria-labelledby="latest-users-title" className={`${card} p-5 sm:p-6`}>
          <SectionHead
            id="latest-users-title"
            title={t.adminDash.latestUsersTitle}
            link={{ href: "/admin?tab=users", label: t.adminDash.viewAll }}
          />
          <ul className="mt-3 divide-y divide-line/60">
            {a.latestUsers.map((u) => (
              <li key={u.id} className="flex items-center gap-3 py-3">
                <span
                  aria-hidden
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-mint"
                >
                  {[...u.name.trim()][0]?.toUpperCase() ?? "?"}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink">
                    <bdi>{u.name}</bdi>
                  </p>
                  <p className="truncate text-xs text-muted">
                    {t.roles[u.role as keyof typeof t.roles]} · {f.timeAgo(u.createdAt, now)}
                  </p>
                </div>
                {u.status === "suspended" ? (
                  <StatusBadge status="suspended" />
                ) : !u.emailVerifiedAt ? (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-semibold text-accent-ink">
                    <MailWarning className="h-3.5 w-3.5" aria-hidden />
                    {t.adminDash.notVerified}
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="latest-donations-title" className={`${card} p-5 sm:p-6`}>
          <SectionHead
            id="latest-donations-title"
            title={t.adminDash.latestDonationsTitle}
            link={{ href: "/admin?tab=donations", label: t.adminDash.viewAll }}
          />
          <ul className="mt-3 divide-y divide-line/60">
            {a.latestDonations.map((d) => (
              <li key={d.id} className="flex items-center gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/donations/${d.id}`}
                    className="block truncate text-sm font-medium text-ink hover:text-forest hover:underline"
                  >
                    {f.quantityOf(d.quantity, d.unit, d.foodType)}
                  </Link>
                  <p className="truncate text-xs text-muted">
                    <bdi>{d.donor.name}</bdi> · {f.timeAgo(d.createdAt, now)}
                  </p>
                </div>
                <StatusBadge status={d.status} />
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div>
        <Link href="/admin" className={button("primary", "md")}>
          <ShieldCheck className="h-4 w-4" aria-hidden />
          {t.adminDash.openAdmin}
        </Link>
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div aria-hidden>
      <Container className="pt-10">
        <div className="h-24 w-2/3 animate-pulse rounded-2xl bg-surface" />
        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-36 animate-pulse rounded-[20px] bg-surface" />
          ))}
        </div>
        <div className="mt-10 h-64 animate-pulse rounded-2xl bg-surface" />
      </Container>
    </div>
  );
}
