// /reservations: tabs "Active" (pending, confirmed) and "Past" (completed, cancelled).
// Receivers see their own reservations; donors see reservations on their donations.
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { DonationPhoto } from "@/components/DonationPhoto";
import { StatusBadge } from "@/components/StatusBadge";
import { fmt } from "@/i18n/core";
import { getI18n, pageTitle } from "@/i18n/server";
import { getCurrentUser } from "@/lib/auth";
import {
  ACTIVE_STATUSES,
  PAST_STATUSES,
  type MyReservation,
  listMyReservations,
} from "@/lib/reservations";
import { RateDonor } from "./RateDonor";
import { ReservationActions } from "./ReservationActions";

export async function generateMetadata(): Promise<Metadata> {
  return { title: await pageTitle("reservations") };
}

export default async function ReservationsPage({ searchParams }: PageProps<"/[lang]/reservations">) {
  const { t } = await getI18n();

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="text-3xl font-bold text-primary sm:text-4xl">{t.reservations.title}</h1>
      <Suspense fallback={<div className="mt-8 h-64 animate-pulse rounded-2xl bg-surface" />}>
        <Content searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Content({ searchParams }: { searchParams: PageProps<"/[lang]/reservations">["searchParams"] }) {
  const { tab } = await searchParams;
  const [{ t }, user] = await Promise.all([getI18n(), getCurrentUser()]);
  if (!user) redirect("/login");

  if (user.role !== "donor" && user.role !== "receiver") {
    return <p className="mt-6 text-muted">{t.reservations.notForAdmins}</p>;
  }

  const showPast = tab === "past";
  const all = await listMyReservations(user);
  const active = all.filter((r) => (ACTIVE_STATUSES as readonly string[]).includes(r.status));
  const past = all.filter((r) => (PAST_STATUSES as readonly string[]).includes(r.status));
  const list = showPast ? past : active;

  return (
    <>
      <p className="mt-2 text-muted">
        {user.role === "donor" ? t.reservations.donorIntro : t.reservations.receiverIntro}
      </p>

      <nav className="mt-6 flex gap-2 border-b border-ink/10" aria-label={t.reservations.tabsLabel}>
        <Tab href="/reservations" active={!showPast} label={t.reservations.active} count={active.length} />
        <Tab href="/reservations?tab=past" active={showPast} label={t.reservations.past} count={past.length} />
      </nav>

      {list.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-ink/15 px-6 py-12 text-center">
          <p className="font-medium text-primary">
            {showPast ? t.reservations.emptyPast : t.reservations.emptyActive}
          </p>
          {!showPast && (
            <p className="mt-1 text-sm text-muted">
              {user.role === "receiver" ? <EmptyReceiverHint text={t.reservations.emptyActiveReceiver} link={t.reservations.browseLink} /> : t.reservations.emptyActiveDonor}
            </p>
          )}
        </div>
      ) : (
        <ul className="mt-6 space-y-4">
          {list.map((r) => (
            <li key={r.id}>
              <ReservationCard reservation={r} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

/** "Find food on the {link} page." with {link} turned into a real link. */
function EmptyReceiverHint({ text, link }: { text: string; link: string }) {
  const [before, after = ""] = text.split("{link}");
  return (
    <>
      {before}
      <Link href="/donations" className="text-forest underline">{link}</Link>
      {after}
    </>
  );
}

function Tab({ href, active, label, count }: { href: string; active: boolean; label: string; count: number }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`-mb-px border-b-2 px-4 py-2.5 text-sm font-semibold ${
        active ? "border-forest text-primary" : "border-transparent text-muted hover:text-forest"
      }`}
    >
      {label} <span className="ms-1 rounded-full bg-surface px-2 py-0.5 text-xs">{count}</span>
    </Link>
  );
}

async function ReservationCard({ reservation: r }: { reservation: MyReservation }) {
  const { t, f } = await getI18n();
  const d = r.donation;
  const other = r.otherPerson;

  return (
    <article className="rounded-2xl border border-ink/10 bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 gap-3">
        <DonationPhoto imageFile={d.imageFile} foodType={d.foodType} alt="" className="h-14 w-14 shrink-0 rounded-lg" iconClass="text-2xl" />
        <div className="min-w-0">
          <Link href={`/donations/${d.id}`} className="font-heading text-lg font-semibold text-primary hover:underline">
            {f.quantity(d.quantity, d.unit)} · {f.food(d.foodType)}
          </Link>
          {/* dir="auto": the text keeps its own direction (so "…" lands at its end); rtl:text-right still lines it up with an Arabic page */}
          <p dir="auto" className="mt-0.5 line-clamp-1 text-sm text-muted rtl:text-right">{d.description}</p>
        </div>
        </div>
        <StatusBadge status={r.status} />
      </div>

      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-xs uppercase tracking-wide text-muted">
            {other.role === "donor" ? t.reservations.donor : t.reservations.receiver}
          </dt>
          <dd className="mt-0.5 font-medium">
            <Link href={`/users/${other.id}`} className="hover:underline"><bdi>{other.name}</bdi></Link>
          </dd>
          <dd className="mt-0.5">
            {other.phoneVisible ? (
              other.phone ? (
                <a href={`tel:${other.phone}`} className="text-forest hover:underline">
                  📞 <span dir="ltr">{other.phone}</span>
                </a>
              ) : (
                <span className="text-muted">{t.reservations.noPhone}</span>
              )
            ) : r.status === "cancelled" ? (
              <span className="text-muted">{t.reservations.phoneNotShared}</span>
            ) : (
              <span className="text-muted">{t.reservations.phoneAfterConfirm}</span>
            )}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="text-xs uppercase tracking-wide text-muted">{t.reservations.pickup}</dt>
          <dd className="mt-0.5">{f.pickupWindow(d.pickupStart, d.pickupEnd)}</dd>
          <dd className="mt-0.5 text-muted">📍 <bdi>{d.address}</bdi></dd>
        </div>
      </dl>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-4">
        <p className="text-xs text-muted">
          {fmt(t.reservations.reservedAt, { date: f.dateTime(r.reservedAt) })}
          {r.completedAt && ` · ${fmt(t.reservations.pickedUpAt, { date: f.dateTime(r.completedAt) })}`}
        </p>
        <ReservationActions reservationId={r.id} status={r.status} myRole={r.myRole} />
        {r.status === "completed" && r.myRole === "receiver" && (
          <RateDonor reservationId={r.id} donorName={other.name} myRating={r.myRating} />
        )}
      </div>
    </article>
  );
}
