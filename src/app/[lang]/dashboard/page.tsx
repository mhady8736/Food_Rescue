// /dashboard: one page, three views (donor / receiver / admin), picked from the logged-in
// user's role. Not logged in -> /login. Everything is read live, behind <Suspense>.
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { DonationCard } from "@/components/DonationCard";
import { DonationPhoto } from "@/components/DonationPhoto";
import { StatusBadge } from "@/components/StatusBadge";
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

const ctaClass = "rounded-lg bg-accent px-5 py-2.5 text-center font-semibold text-primary hover:brightness-95";
const sectionTitle = "text-xl font-semibold text-primary";

export default function DashboardPage({ searchParams }: PageProps<"/[lang]/dashboard">) {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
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
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-medium text-muted">{t.dashboard.title}</p>
          <h1 className="mt-1 text-3xl font-bold text-primary sm:text-4xl">
            {fmt(t.dashboard.hello, { name: user.name })}
          </h1>
          {intro && <p className="mt-2 text-muted">{intro}</p>}
        </div>
        {user.role === "donor" && (
          <Link href="/donations/new" className={ctaClass}>
            {t.dashboard.addDonation}
          </Link>
        )}
      </div>

      {user.role === "donor" && <DonorView user={user} />}
      {user.role === "receiver" && <ReceiverView user={user} query={query} />}
      {user.role === "admin" && <AdminView />}
    </>
  );
}

// ---------- shared pieces

function StatCards({ label, items }: { label: string; items: { label: string; value: string; highlight?: boolean }[] }) {
  return (
    <section aria-label={label} className="mt-8">
      <dl className="grid grid-cols-3 gap-2 sm:gap-4">
        {items.map((item) => (
          <div
            key={item.label}
            className={`flex flex-col-reverse justify-end rounded-2xl p-3 sm:p-5 ${item.highlight ? "bg-accent/30" : "bg-surface"}`}
          >
            <dt className="mt-1 text-xs text-muted sm:text-sm">{item.label}</dt>
            <dd className="font-heading text-3xl font-bold text-primary sm:text-4xl">{item.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function EmptyState({ title, text, action }: { title: string; text: string; action?: React.ReactNode }) {
  return (
    <div className="mt-4 flex flex-col items-center rounded-2xl border border-dashed border-ink/15 px-6 py-10 text-center">
      <p className="font-semibold text-primary">{title}</p>
      <p className="mt-1 max-w-md text-sm text-muted">{text}</p>
      {action && <div className="mt-5">{action}</div>}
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
        <section className="mt-8 rounded-2xl border border-accent bg-accent/15 p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-primary">
                {plural(locale, t.dashboard.pendingTitle, data.pending.length)}
              </h2>
              <p className="mt-0.5 text-sm text-muted">{t.dashboard.pendingText}</p>
            </div>
            <Link
              href="/reservations"
              className="whitespace-nowrap rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-cream hover:bg-forest"
            >
              {t.dashboard.manageReservations}
            </Link>
          </div>
          <ul className="mt-4 space-y-2">
            {data.pending.slice(0, 5).map((r) => (
              <li
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-lg bg-white px-4 py-3 text-sm"
              >
                <span className="min-w-0 font-medium">
                  {fmt(t.dashboard.pendingItem, {
                    name: r.otherPerson.name,
                    what: f.quantityOf(r.donation.quantity, r.donation.unit, r.donation.foodType),
                  })}
                </span>
                <span className="text-muted">{f.timeAgo(r.reservedAt, now)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <StatCards
        label={t.dashboard.statsLabel}
        items={[
          { label: t.dashboard.stats.activeDonations, value: f.number(data.activeDonations) },
          { label: t.dashboard.stats.completedPickups, value: f.number(data.completedPickups) },
          {
            label: t.dashboard.stats.waitingConfirm,
            value: f.number(data.waitingConfirm),
            highlight: data.waitingConfirm > 0,
          },
        ]}
      />

      <section className="mt-10">
        <h2 className={sectionTitle}>{t.dashboard.myDonations}</h2>
        {data.donations.length === 0 ? (
          <EmptyState
            title={t.dashboard.noDonationsTitle}
            text={t.dashboard.noDonationsText}
            action={
              <Link href="/donations/new" className={ctaClass}>
                {t.dashboard.postFirst}
              </Link>
            }
          />
        ) : (
          <ul className="mt-4 divide-y divide-ink/10 overflow-hidden rounded-2xl border border-ink/10 bg-white">
            {data.donations.map((d) => (
              <li key={d.id}>
                <Link
                  href={`/donations/${d.id}`}
                  className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 py-4 hover:bg-surface"
                >
                  <DonationPhoto imageFile={d.imageFile} foodType={d.foodType} alt="" className="h-14 w-14 shrink-0 rounded-lg" iconClass="text-2xl" />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-primary">
                      {f.quantity(d.quantity, d.unit)} · {f.food(d.foodType)}
                    </p>
                    {/* dir="auto": the text keeps its own direction (so "…" lands at its end); rtl:text-right still lines it up with an Arabic page */}
          <p dir="auto" className="mt-0.5 line-clamp-1 text-sm text-muted rtl:text-right">{d.description}</p>
                    <p className="mt-1 text-xs text-muted">
                      🕒 {f.pickupWindow(d.pickupStart, d.pickupEnd)} ·{" "}
                      {fmt(t.dashboard.posted, { time: f.timeAgo(d.createdAt, now) })}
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
          { label: t.dashboard.stats.activeReservations, value: f.number(data.activeReservations) },
          { label: t.dashboard.stats.completedPickups, value: f.number(data.completedPickups) },
          {
            label: location
              ? fmt(t.dashboard.stats.nearYou, { km: NEARBY_KM })
              : t.dashboard.stats.availableNow,
            value: f.number(data.nearbyCount),
          },
        ]}
      />

      <section className="mt-10">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className={sectionTitle}>{t.dashboard.myReservations}</h2>
          {data.active.length > 0 && (
            <Link href="/reservations" className="text-sm font-medium text-forest hover:underline">
              {t.dashboard.viewReservations}
            </Link>
          )}
        </div>
        {data.active.length === 0 ? (
          <EmptyState title={t.dashboard.noReservationsTitle} text={t.dashboard.noReservationsText} />
        ) : (
          <ul className="mt-4 grid gap-3 md:grid-cols-2">
            {data.active.map((r) => (
              <li key={r.id}>
                <Link
                  href={`/donations/${r.donation.id}`}
                  className="flex gap-3 rounded-2xl border border-ink/10 bg-white p-4 hover:bg-surface"
                >
                  <DonationPhoto imageFile={r.donation.imageFile} foodType={r.donation.foodType} alt="" className="h-16 w-16 shrink-0 rounded-lg" iconClass="text-2xl" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <p className="min-w-0 font-semibold text-primary">
                        {f.quantity(r.donation.quantity, r.donation.unit)} · {f.food(r.donation.foodType)}
                      </p>
                      <StatusBadge status={r.status} />
                    </div>
                    <p className="mt-1 text-sm">{fmt(t.dashboard.from, { name: r.otherPerson.name })}</p>
                    <p className="mt-1 text-xs text-muted">
                      🕒 {f.pickupWindow(r.donation.pickupStart, r.donation.pickupEnd)}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-10">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className={sectionTitle}>{location ? t.dashboard.nearestTitle : t.dashboard.availableTitle}</h2>
          <Link href="/donations" className="text-sm font-medium text-forest hover:underline">
            {t.dashboard.browseAll}
          </Link>
        </div>
        <NearbyLocation source={source} />
        {data.nearest.length === 0 ? (
          <EmptyState
            title={t.dashboard.noFoodTitle}
            text={t.dashboard.noFoodText}
            action={
              <Link href="/donations" className={ctaClass}>
                {t.dashboard.browseFood}
              </Link>
            }
          />
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
    <section className="mt-8 rounded-2xl border border-ink/10 bg-white p-8">
      <span className="text-4xl" aria-hidden>🛠️</span>
      <h2 className="mt-3 text-2xl font-bold text-primary">{t.dashboard.adminTitle}</h2>
      <p className="mt-2 max-w-lg text-muted">{t.dashboard.adminText}</p>
      <Link href="/admin" className={`mt-6 inline-block ${ctaClass}`}>
        {t.dashboard.adminOpen}
      </Link>
    </section>
  );
}

function DashboardSkeleton() {
  return (
    <div aria-hidden>
      <div className="h-16 w-64 animate-pulse rounded-lg bg-surface" />
      <div className="mt-8 grid grid-cols-3 gap-2 sm:gap-4">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-28 animate-pulse rounded-2xl bg-surface" />
        ))}
      </div>
      <div className="mt-10 h-64 animate-pulse rounded-2xl bg-surface" />
    </div>
  );
}
