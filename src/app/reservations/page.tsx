// /reservations: tabs "Active" (pending, confirmed) and "Past" (completed, cancelled).
// Receivers see their own reservations; donors see reservations on their donations.
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { StatusBadge } from "@/components/StatusBadge";
import { getCurrentUser } from "@/lib/auth";
import { foodTypeLabel } from "@/lib/donation-rules";
import { formatDateTime, formatPickupWindow } from "@/lib/format";
import {
  ACTIVE_STATUSES,
  PAST_STATUSES,
  type MyReservation,
  listMyReservations,
} from "@/lib/reservations";
import { ReservationActions } from "./ReservationActions";

export const metadata: Metadata = {
  title: "Reservations · Food Rescue",
};

export default function ReservationsPage({ searchParams }: PageProps<"/reservations">) {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="text-3xl font-bold text-primary sm:text-4xl">Reservations</h1>
      <Suspense fallback={<div className="mt-8 h-64 animate-pulse rounded-2xl bg-surface" />}>
        <Content searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Content({ searchParams }: { searchParams: PageProps<"/reservations">["searchParams"] }) {
  const { tab } = await searchParams;
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  if (user.role !== "donor" && user.role !== "receiver") {
    return <p className="mt-6 text-muted">Reservations are for donors and receivers.</p>;
  }

  const showPast = tab === "past";
  const all = await listMyReservations(user);
  const active = all.filter((r) => (ACTIVE_STATUSES as readonly string[]).includes(r.status));
  const past = all.filter((r) => (PAST_STATUSES as readonly string[]).includes(r.status));
  const list = showPast ? past : active;

  return (
    <>
      <p className="mt-2 text-muted">
        {user.role === "donor"
          ? "People who reserved your donations. Confirm them, then mark them as picked up."
          : "Food you reserved. The donor's phone appears once they confirm."}
      </p>

      <nav className="mt-6 flex gap-2 border-b border-ink/10" aria-label="Reservation tabs">
        <Tab href="/reservations" active={!showPast} label="Active" count={active.length} />
        <Tab href="/reservations?tab=past" active={showPast} label="Past" count={past.length} />
      </nav>

      {list.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-ink/15 px-6 py-12 text-center">
          <p className="font-medium text-primary">
            {showPast ? "No past reservations yet." : "No active reservations."}
          </p>
          {!showPast && (
            <p className="mt-1 text-sm text-muted">
              {user.role === "receiver" ? (
                <>
                  Find food on the <Link href="/donations" className="text-forest underline">Browse food</Link> page.
                </>
              ) : (
                "When a receiver reserves one of your donations, it shows up here."
              )}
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

function Tab({ href, active, label, count }: { href: string; active: boolean; label: string; count: number }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`-mb-px border-b-2 px-4 py-2.5 text-sm font-semibold ${
        active ? "border-forest text-primary" : "border-transparent text-muted hover:text-forest"
      }`}
    >
      {label} <span className="ml-1 rounded-full bg-surface px-2 py-0.5 text-xs">{count}</span>
    </Link>
  );
}

function ReservationCard({ reservation: r }: { reservation: MyReservation }) {
  const d = r.donation;
  const other = r.otherPerson;

  return (
    <article className="rounded-2xl border border-ink/10 bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link href={`/donations/${d.id}`} className="font-heading text-lg font-semibold text-primary hover:underline">
            {d.quantity} {d.unit} · {foodTypeLabel(d.foodType)}
          </Link>
          <p className="mt-0.5 line-clamp-1 text-sm text-muted">{d.description}</p>
        </div>
        <StatusBadge status={r.status} />
      </div>

      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-xs uppercase tracking-wide text-muted">
            {other.role === "donor" ? "Donor" : "Receiver"}
          </dt>
          <dd className="mt-0.5 font-medium">{other.name}</dd>
          <dd className="mt-0.5">
            {other.phoneVisible ? (
              other.phone ? (
                <a href={`tel:${other.phone}`} className="text-forest hover:underline">📞 {other.phone}</a>
              ) : (
                <span className="text-muted">No phone on file</span>
              )
            ) : r.status === "cancelled" ? (
              <span className="text-muted">Phone not shared</span>
            ) : (
              <span className="text-muted">Phone shown after confirmation</span>
            )}
          </dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-wide text-muted">Pickup</dt>
          <dd className="mt-0.5">{formatPickupWindow(d.pickupStart, d.pickupEnd)}</dd>
          <dd className="mt-0.5 text-muted">📍 {d.address}</dd>
        </div>
      </dl>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-4">
        <p className="text-xs text-muted">
          Reserved {formatDateTime(r.reservedAt)}
          {r.completedAt && ` · Picked up ${formatDateTime(r.completedAt)}`}
        </p>
        <ReservationActions reservationId={r.id} status={r.status} myRole={r.myRole} />
      </div>
    </article>
  );
}
