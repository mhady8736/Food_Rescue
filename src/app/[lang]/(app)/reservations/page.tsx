// /reservations: tabs "Active" (pending, confirmed) and "Past" (completed, cancelled).
// Receivers see their own reservations; donors see reservations on their donations.
import { CalendarCheck, CalendarClock, Clock, History, MapPin, Phone, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { DonationPhoto } from "@/components/DonationPhoto";
import { StatusBadge } from "@/components/StatusBadge";
import { Container } from "@/components/ui/Container";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { card } from "@/components/ui/styles";
import { Tabs } from "@/components/ui/Tabs";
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
  return (
    <main className="flex-1 pb-16">
      <Suspense fallback={<ReservationsSkeleton />}>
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
    return (
      <>
        <PageHeader title={t.reservations.title} />
        <Container className="pt-8">
          <EmptyState icon={ShieldCheck} title={t.reservations.notForAdmins} />
        </Container>
      </>
    );
  }

  const showPast = tab === "past";
  const all = await listMyReservations(user);
  const active = all.filter((r) => (ACTIVE_STATUSES as readonly string[]).includes(r.status));
  const past = all.filter((r) => (PAST_STATUSES as readonly string[]).includes(r.status));
  const list = showPast ? past : active;

  return (
    <>
      <PageHeader
        title={t.reservations.title}
        subtitle={user.role === "donor" ? t.reservations.donorIntro : t.reservations.receiverIntro}
      >
        <Tabs
          label={t.reservations.tabsLabel}
          tabs={[
            { href: "/reservations", label: t.reservations.active, active: !showPast, count: active.length },
            { href: "/reservations?tab=past", label: t.reservations.past, active: showPast, count: past.length },
          ]}
        />
      </PageHeader>

      <Container className="max-w-4xl pt-8">
        {list.length === 0 ? (
          <EmptyState
            icon={showPast ? History : CalendarCheck}
            title={showPast ? t.reservations.emptyPast : t.reservations.emptyActive}
            text={
              !showPast &&
              (user.role === "receiver" ? (
                <EmptyReceiverHint text={t.reservations.emptyActiveReceiver} link={t.reservations.browseLink} />
              ) : (
                t.reservations.emptyActiveDonor
              ))
            }
          />
        ) : (
          <ul className="space-y-4">
            {list.map((r) => (
              <li key={r.id}>
                <ReservationCard reservation={r} />
              </li>
            ))}
          </ul>
        )}
      </Container>
    </>
  );
}

/** "Find food on the {link} page." with {link} turned into a real link. */
function EmptyReceiverHint({ text, link }: { text: string; link: string }) {
  const [before, after = ""] = text.split("{link}");
  return (
    <>
      {before}
      <Link href="/donations" className="font-medium text-forest underline">{link}</Link>
      {after}
    </>
  );
}

async function ReservationCard({ reservation: r }: { reservation: MyReservation }) {
  const { t, f } = await getI18n();
  const d = r.donation;
  const other = r.otherPerson;

  return (
    <article className={`${card} overflow-hidden`}>
      <div className="flex flex-wrap items-start justify-between gap-3 p-5">
        <div className="flex min-w-0 flex-1 gap-4">
          <DonationPhoto imageFile={d.imageFile} foodType={d.foodType} alt="" className="h-16 w-16 shrink-0 rounded-xl" iconClass="text-2xl" />
          <div className="min-w-0">
            <Link href={`/donations/${d.id}`} className="font-heading text-lg font-semibold text-primary hover:underline">
              {f.quantity(d.quantity, d.unit)} · {f.food(d.foodType)}
            </Link>
            {/* dir="auto": the text keeps its own direction (so "…" lands at its end); the page direction sets the alignment */}
            <p dir="auto" className="mt-0.5 line-clamp-1 text-sm text-muted rtl:text-right ltr:text-left">{d.description}</p>
          </div>
        </div>
        <StatusBadge status={r.status} />
      </div>

      <dl className="grid gap-4 border-t border-line bg-cream/60 px-5 py-4 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-xs font-medium text-muted">
            {other.role === "donor" ? t.reservations.donor : t.reservations.receiver}
          </dt>
          <dd className="mt-1 font-semibold text-ink">
            <Link href={`/users/${other.id}`} className="hover:underline"><bdi>{other.name}</bdi></Link>
          </dd>
          <dd className="mt-1">
            {other.phoneVisible ? (
              other.phone ? (
                <a href={`tel:${other.phone}`} className="inline-flex items-center gap-1.5 font-medium text-forest hover:underline">
                  <Phone className="h-4 w-4" aria-hidden />
                  <span dir="ltr">{other.phone}</span>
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
          <dt className="text-xs font-medium text-muted">{t.reservations.pickup}</dt>
          <dd className="mt-1 flex items-start gap-1.5">
            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-forest/70" aria-hidden />
            {f.pickupWindow(d.pickupStart, d.pickupEnd)}
          </dd>
          <dd className="mt-1 flex items-start gap-1.5 text-muted">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-forest/70" aria-hidden />
            <bdi>{d.address}</bdi>
          </dd>
        </div>
      </dl>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-4">
        <p className="flex items-center gap-1.5 text-xs text-muted">
          <CalendarClock className="h-3.5 w-3.5 shrink-0" aria-hidden />
          <span>
            {fmt(t.reservations.reservedAt, { date: f.dateTime(r.reservedAt) })}
            {r.completedAt && ` · ${fmt(t.reservations.pickedUpAt, { date: f.dateTime(r.completedAt) })}`}
          </span>
        </p>
        <ReservationActions reservationId={r.id} status={r.status} myRole={r.myRole} />
        {r.status === "completed" && r.myRole === "receiver" && (
          <RateDonor reservationId={r.id} donorName={other.name} myRating={r.myRating} />
        )}
      </div>
    </article>
  );
}

function ReservationsSkeleton() {
  return (
    <div aria-hidden>
      <div className="h-48 animate-pulse bg-mint/20" />
      <Container className="max-w-4xl space-y-4 pt-8">
        {[0, 1].map((i) => (
          <div key={i} className="h-56 animate-pulse rounded-2xl bg-surface" />
        ))}
      </Container>
    </div>
  );
}
