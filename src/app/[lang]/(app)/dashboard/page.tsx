// /dashboard: one page, three views (donor / receiver / admin), picked from the logged-in
// user's role. Not logged in -> /login. Everything is read live, behind <Suspense>.
import {
  ArrowRight,
  BellRing,
  CalendarCheck,
  Clock,
  HandHeart,
  MapPinned,
  PackageCheck,
  Plus,
  ShieldCheck,
  ShoppingBasket,
  Store,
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
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { card, noArrow, sectionTitle } from "@/components/ui/styles";
import { fmt, plural } from "@/i18n/core";
import { getI18n, pageTitle } from "@/i18n/server";
import { getCurrentUser } from "@/lib/auth";
import { listDonationsQuery } from "@/lib/donation-rules";
import { NEARBY_KM } from "@/lib/notifications";
import { getDonorDashboard, getReceiverDashboard } from "@/lib/stats";
import { NearbyLocation } from "./NearbyLocation";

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
    user.role === "donor" ? t.dashboard.donorIntro : user.role === "receiver" ? t.dashboard.receiverIntro : null;

  return (
    <>
      <PageHeader
        eyebrow={t.dashboard.title}
        title={fmt(t.dashboard.hello, { name: user.name })}
        subtitle={intro}
        actions={
          user.role === "donor" && (
            <Link href="/donations/new" className={button("accent", "md")}>
              <Plus className="h-4 w-4" aria-hidden />
              {t.dashboard.addDonation.replace(/^\+\s*/, "")}
            </Link>
          )
        }
      />
      <Container className="pt-8">
        {user.role === "donor" && <DonorView user={user} />}
        {user.role === "receiver" && <ReceiverView user={user} query={query} />}
        {user.role === "admin" && <AdminView />}
      </Container>
    </>
  );
}

// ---------- shared pieces

function StatCards({
  label,
  items,
}: {
  label: string;
  items: { label: string; value: string; icon: React.ComponentType<{ className?: string }>; highlight?: boolean }[];
}) {
  return (
    <section aria-label={label} className="grid grid-cols-3 gap-2 sm:gap-4">
      {items.map((item) => (
        <StatCard
          key={item.label}
          label={item.label}
          value={item.value}
          icon={item.icon}
          tone={item.highlight ? "highlight" : "default"}
        />
      ))}
    </section>
  );
}

function SectionHead({ title, link }: { title: string; link?: { href: string; label: string } }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-2">
      <h2 className={sectionTitle}>{title}</h2>
      {link && (
        <Link href={link.href} className="inline-flex items-center gap-1 text-sm font-semibold text-forest hover:underline">
          {noArrow(link.label)}
          <Forward />
        </Link>
      )}
    </div>
  );
}

// ---------- donor

async function DonorView({ user }: { user: User }) {
  const { t, f, locale } = await getI18n();
  const data = await getDonorDashboard(user);
  const now = new Date();

  return (
    <>
      {data.pending.length > 0 && (
        <section className="mb-8 rounded-2xl border border-accent/50 bg-accent/10 p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
                <BellRing className="h-5 w-5" aria-hidden />
              </span>
              <div>
                <h2 className="text-lg font-semibold text-primary">
                  {plural(locale, t.dashboard.pendingTitle, data.pending.length)}
                </h2>
                <p className="mt-0.5 text-sm text-muted">{t.dashboard.pendingText}</p>
              </div>
            </div>
            <Link href="/reservations" className={button("primary", "sm")}>
              {noArrow(t.dashboard.manageReservations)}
              <Forward />
            </Link>
          </div>
          <ul className="mt-4 space-y-2">
            {data.pending.slice(0, 5).map((r) => (
              <li
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-xl border border-line bg-white px-4 py-3 text-sm"
              >
                <span className="min-w-0 font-medium">
                  {fmt(t.dashboard.pendingItem, {
                    name: r.otherPerson.name,
                    what: f.quantityOf(r.donation.quantity, r.donation.unit, r.donation.foodType),
                  })}
                </span>
                <span className="text-xs text-muted">{f.timeAgo(r.reservedAt, now)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <StatCards
        label={t.dashboard.statsLabel}
        items={[
          { label: t.dashboard.stats.activeDonations, value: f.number(data.activeDonations), icon: Store },
          { label: t.dashboard.stats.completedPickups, value: f.number(data.completedPickups), icon: PackageCheck },
          {
            label: t.dashboard.stats.waitingConfirm,
            value: f.number(data.waitingConfirm),
            icon: BellRing,
            highlight: data.waitingConfirm > 0,
          },
        ]}
      />

      <section className="mt-10">
        <SectionHead title={t.dashboard.myDonations} />
        {data.donations.length === 0 ? (
          <EmptyState
            className="mt-4"
            icon={HandHeart}
            title={t.dashboard.noDonationsTitle}
            text={t.dashboard.noDonationsText}
            action={
              <Link href="/donations/new" className={button("accent", "md")}>
                <Plus className="h-4 w-4" aria-hidden />
                {t.dashboard.postFirst}
              </Link>
            }
          />
        ) : (
          <ul className={`mt-4 divide-y divide-line overflow-hidden ${card}`}>
            {data.donations.map((d) => (
              <li key={d.id}>
                <Link
                  href={`/donations/${d.id}`}
                  className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 py-4 transition-colors hover:bg-cream"
                >
                  <DonationPhoto imageFile={d.imageFile} foodType={d.foodType} alt="" className="h-14 w-14 shrink-0 rounded-xl" iconClass="text-2xl" />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-primary">
                      {f.quantity(d.quantity, d.unit)} · {f.food(d.foodType)}
                    </p>
                    {/* dir="auto": the text keeps its own direction (so "…" lands at its end); the page direction sets the alignment */}
                    <p dir="auto" className="mt-0.5 line-clamp-1 text-sm text-muted rtl:text-right ltr:text-left">{d.description}</p>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
                      <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden />
                      <span>
                        {f.pickupWindow(d.pickupStart, d.pickupEnd)} · {fmt(t.dashboard.posted, { time: f.timeAgo(d.createdAt, now) })}
                      </span>
                    </p>
                  </div>
                  <StatusBadge status={d.status} />
                </Link>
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

  return (
    <>
      <StatCards
        label={t.dashboard.statsLabel}
        items={[
          { label: t.dashboard.stats.activeReservations, value: f.number(data.activeReservations), icon: CalendarCheck },
          { label: t.dashboard.stats.completedPickups, value: f.number(data.completedPickups), icon: PackageCheck },
          {
            label: location ? fmt(t.dashboard.stats.nearYou, { km: NEARBY_KM }) : t.dashboard.stats.availableNow,
            value: f.number(data.nearbyCount),
            icon: MapPinned,
          },
        ]}
      />

      <section className="mt-10">
        <SectionHead
          title={t.dashboard.myReservations}
          link={data.active.length > 0 ? { href: "/reservations", label: t.dashboard.viewReservations } : undefined}
        />
        {data.active.length === 0 ? (
          <EmptyState className="mt-4" icon={CalendarCheck} title={t.dashboard.noReservationsTitle} text={t.dashboard.noReservationsText} />
        ) : (
          <ul className="mt-4 grid gap-3 md:grid-cols-2">
            {data.active.map((r) => (
              <li key={r.id}>
                <Link
                  href={`/donations/${r.donation.id}`}
                  className={`flex gap-4 p-4 ${card} transition-colors hover:border-forest/20`}
                >
                  <DonationPhoto imageFile={r.donation.imageFile} foodType={r.donation.foodType} alt="" className="h-16 w-16 shrink-0 rounded-xl" iconClass="text-2xl" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <p className="min-w-0 font-semibold text-primary">
                        {f.quantity(r.donation.quantity, r.donation.unit)} · {f.food(r.donation.foodType)}
                      </p>
                      <StatusBadge status={r.status} />
                    </div>
                    <p className="mt-1 text-sm">{fmt(t.dashboard.from, { name: r.otherPerson.name })}</p>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
                      <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden />
                      {f.pickupWindow(r.donation.pickupStart, r.donation.pickupEnd)}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-10">
        <SectionHead
          title={location ? t.dashboard.nearestTitle : t.dashboard.availableTitle}
          link={{ href: "/donations", label: t.dashboard.browseAll }}
        />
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
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {data.nearest.map((d) => (
              <DonationCard key={d.id} donation={d} now={now} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}

// ---------- admin

async function AdminView() {
  const { t } = await getI18n();
  return (
    <section className="relative overflow-hidden rounded-3xl bg-primary p-8 text-cream sm:p-10">
      <div aria-hidden className="pointer-events-none absolute -end-16 -top-16 h-56 w-56 rounded-full bg-forest" />
      <span className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-cream/10 text-mint">
        <ShieldCheck className="h-6 w-6" aria-hidden />
      </span>
      <h2 className="relative mt-5 text-2xl font-bold">{t.dashboard.adminTitle}</h2>
      <p className="relative mt-2 max-w-lg text-cream/75">{t.dashboard.adminText}</p>
      <Link href="/admin" className={button("accent", "md", "relative mt-6")}>
        {noArrow(t.dashboard.adminOpen)}
        <Forward />
      </Link>
    </section>
  );
}

function DashboardSkeleton() {
  return (
    <div aria-hidden>
      <div className="h-40 animate-pulse bg-mint/20" />
      <Container className="pt-8">
        <div className="grid grid-cols-3 gap-2 sm:gap-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-surface" />
          ))}
        </div>
        <div className="mt-10 h-64 animate-pulse rounded-2xl bg-surface" />
      </Container>
    </div>
  );
}
