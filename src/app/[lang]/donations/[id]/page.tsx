// /donations/[id]: full details. The owner sees Edit/Delete and who reserved it;
// receivers see "Reserve now" and, after reserving, their reservation status.
import { ArrowRight, CalendarClock, Clock, ExternalLink, MapPin, Pencil, Phone, Star, StickyNote, Timer } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { DonationPhoto } from "@/components/DonationPhoto";
import { StatusBadge } from "@/components/StatusBadge";
import { button } from "@/components/ui/button";
import { Container } from "@/components/ui/Container";
import { card, noArrow } from "@/components/ui/styles";
import { fmt, plural } from "@/i18n/core";
import { expiresSoon } from "@/i18n/format";
import { getI18n, pageTitle } from "@/i18n/server";
import { getCurrentUser } from "@/lib/auth";
import { type DonationDetails, getDonation, isHiddenFrom } from "@/lib/donations";
import { canSeePhone, getActiveReservation, getMyLatestReservation } from "@/lib/reservations";
import { DeleteDonationButton } from "./DeleteDonationButton";
import { ReserveButton } from "./ReserveButton";

export async function generateMetadata(): Promise<Metadata> {
  return { title: await pageTitle("donation") };
}

const Forward = () => <ArrowRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden />;

export default async function DonationPage({ params }: PageProps<"/[lang]/donations/[id]">) {
  const { t } = await getI18n();

  return (
    <main className="flex-1 pb-16">
      <Container className="pt-6 sm:pt-8">
        <Link href="/donations" className="inline-flex items-center gap-1.5 text-sm font-medium text-forest hover:text-primary">
          <ArrowRight className="h-4 w-4 rotate-180 rtl:rotate-0" aria-hidden />
          {noArrow(t.donation.back)}
        </Link>
        <Suspense fallback={<div className="mt-6 h-[28rem] animate-pulse rounded-3xl bg-surface" />}>
          <Details params={params} />
        </Suspense>
      </Container>
    </main>
  );
}

async function Details({ params }: { params: PageProps<"/[lang]/donations/[id]">["params"] }) {
  const { id } = await params;
  await connection();

  const donationId = Number(id);
  if (!Number.isInteger(donationId) || donationId <= 0) notFound();

  const [{ t, f, locale }, donation, user] = await Promise.all([
    getI18n(),
    getDonation(donationId),
    getCurrentUser(),
  ]);
  if (!donation) notFound();
  // Removed by an admin, or the donor is suspended: only the donor and admins can still open it.
  if (isHiddenFrom(donation, user)) notFound();

  const now = new Date();
  const d = donation;
  const soon = expiresSoon(d.expiryTime, now);

  return (
    <article className="mt-5 grid gap-8 lg:grid-cols-[1fr_22rem]">
      <div className="min-w-0">
        <div className="overflow-hidden rounded-3xl border border-line shadow-card">
          <DonationPhoto
            imageFile={d.imageFile}
            foodType={d.foodType}
            alt={fmt(t.donation.photoAlt, { food: f.food(d.foodType) })}
            label={d.imageFile ? undefined : f.food(d.foodType)}
            iconClass="text-6xl"
            className="h-64 w-full sm:h-96"
          />
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-mint/70 px-3 py-1 text-xs font-semibold text-primary">{f.food(d.foodType)}</span>
          <StatusBadge status={d.status} />
          {d.status === "available" && (
            <span
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                soon ? "bg-accent text-primary" : "bg-surface text-muted"
              }`}
            >
              <Timer className="h-3.5 w-3.5" aria-hidden />
              {f.expiresIn(d.expiryTime, now)}
            </span>
          )}
        </div>

        <h1 className="mt-4 text-3xl font-bold tracking-tight text-primary sm:text-4xl">
          {f.quantityOf(d.quantity, d.unit, d.foodType)}
        </h1>
        <p dir="auto" className="mt-4 whitespace-pre-line text-lg leading-relaxed text-ink/85 rtl:text-right ltr:text-left">
          {d.description}
        </p>

        <dl className="mt-8 grid gap-3 sm:grid-cols-2">
          <Info icon={Clock} label={t.donation.pickupWindow} value={f.pickupWindow(d.pickupStart, d.pickupEnd)} />
          <Info icon={Timer} label={t.donation.expires} value={f.dateTime(d.expiryTime)} />
          <Info
            icon={MapPin}
            label={t.donation.address}
            value={
              <a
                href={`https://www.google.com/maps?q=${d.lat},${d.lng}`}
                target="_blank"
                rel="noreferrer"
                title={t.donation.openInMaps}
                className="inline-flex items-center gap-1 text-forest underline-offset-4 hover:underline"
              >
                <bdi>{d.address}</bdi>
                <ExternalLink className="h-3.5 w-3.5 shrink-0 rtl:-scale-x-100" aria-hidden />
              </a>
            }
          />
          <Info icon={CalendarClock} label={t.donation.posted} value={f.dateTime(d.createdAt)} />
        </dl>

        {d.notes && (
          <div className="mt-6 flex gap-3 rounded-2xl border border-accent/40 bg-accent/10 p-5">
            <StickyNote className="mt-0.5 h-5 w-5 shrink-0 text-accent-ink" aria-hidden />
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-accent-ink">{t.donation.notesTitle}</h2>
              <p dir="auto" className="mt-1 whitespace-pre-line rtl:text-right ltr:text-left">{d.notes}</p>
            </div>
          </div>
        )}
      </div>

      <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
        <div className={`${card} p-5`}>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">{t.donation.donatedBy}</p>
          <div className="mt-3 flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-forest font-heading text-lg font-bold text-mint" aria-hidden>
              {d.donor.name.trim().charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0">
              <Link
                href={`/users/${d.donor.id}`}
                dir="auto"
                className="block truncate font-heading text-lg font-semibold text-primary hover:underline rtl:text-right ltr:text-left"
              >
                {d.donor.name}
              </Link>
              <p className="flex items-center gap-1 text-sm text-muted">
                {d.donor.ratingCount > 0 ? (
                  <>
                    <Star className="h-4 w-4 fill-accent text-accent" aria-hidden />
                    {plural(locale, t.donation.reviews, d.donor.ratingCount, {
                      rating: f.number(Number(d.donor.ratingAverage.toFixed(1))),
                    }).replace(/^★\s*/, "")}
                  </>
                ) : (
                  t.donation.noReviews
                )}
              </p>
            </div>
          </div>
        </div>
        <Actions donation={d} user={user} />
      </aside>
    </article>
  );
}

function Info({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="flex gap-3 rounded-2xl border border-line bg-white p-4">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-mint/60 text-primary">
        <Icon className="h-5 w-5" aria-hidden />
      </span>
      <div className="min-w-0">
        <dt className="text-xs font-medium text-muted">{label}</dt>
        <dd className="mt-0.5 font-medium text-ink">{value}</dd>
      </div>
    </div>
  );
}

type Viewer = Awaited<ReturnType<typeof getCurrentUser>>;

/** Side box: what this visitor can do with the donation. */
async function Actions({ donation, user }: { donation: DonationDetails; user: Viewer }) {
  const { t, f } = await getI18n();
  const isOwner = user?.id === donation.donorId;

  if (isOwner) {
    const active = await getActiveReservation(donation.id);
    const canEdit = donation.status === "available";
    const canDelete = donation.status !== "reserved" && !active;
    return (
      <div className={`${card} space-y-4 p-5`}>
        <p className="text-sm font-semibold text-primary">{t.donation.yourDonation}</p>
        {active && (
          <div className="rounded-xl border border-line bg-cream p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">{t.donation.reservedBy}</p>
              <StatusBadge status={active.status} />
            </div>
            <p dir="auto" className="mt-2 font-heading text-lg font-semibold text-primary rtl:text-right ltr:text-left">{active.receiver.name}</p>
            <p className="mt-1 text-sm">
              {canSeePhone(active.status) && active.receiver.phone ? (
                <a href={`tel:${active.receiver.phone}`} className="inline-flex items-center gap-1.5 font-medium text-forest hover:underline">
                  <Phone className="h-4 w-4" aria-hidden />
                  <span dir="ltr">{active.receiver.phone}</span>
                </a>
              ) : (
                <span className="text-muted">{t.donation.phoneAfterConfirm}</span>
              )}
            </p>
            <Link href="/reservations" className={button("secondary", "sm", "mt-3 w-full")}>
              {noArrow(t.donation.manageReservations)}
              <Forward />
            </Link>
          </div>
        )}
        {canEdit && !active && (
          <Link href={`/donations/${donation.id}/edit`} className={button("primary", "md", "w-full")}>
            <Pencil className="h-4 w-4" aria-hidden />
            {t.donation.edit}
          </Link>
        )}
        {canDelete ? (
          <DeleteDonationButton donationId={donation.id} />
        ) : (
          <p className="text-sm text-muted">{t.donation.reservedCantChange}</p>
        )}
      </div>
    );
  }

  if (user?.role === "receiver") {
    const mine = await getMyLatestReservation(donation.id, user.id);
    const myActive = mine && (mine.status === "pending" || mine.status === "confirmed");

    if (mine && (myActive || mine.status === "completed")) {
      const text = {
        pending: t.donation.pendingText,
        confirmed: t.donation.confirmedText,
        completed: t.donation.completedText,
      }[mine.status as "pending" | "confirmed" | "completed"];
      return (
        <div className="rounded-2xl border border-forest/15 bg-mint/40 p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-semibold text-primary">{t.donation.yourReservation}</p>
            <StatusBadge status={mine.status} />
          </div>
          <p className="mt-2 text-sm leading-relaxed">{text}</p>
          <Link href="/reservations" className={button("primary", "sm", "mt-4 w-full")}>
            {noArrow(t.donation.goToReservations)}
            <Forward />
          </Link>
        </div>
      );
    }

    if (donation.status === "available") {
      return (
        <div className={`${card} p-5`}>
          <ReserveButton donationId={donation.id} />
        </div>
      );
    }
  }

  if (donation.status !== "available") {
    return (
      <p className={`${card} p-5 text-sm text-muted`}>
        {fmt(t.donation.notReservable, { status: f.status(donation.status) })}
      </p>
    );
  }

  if (!user) {
    return (
      <div className={`${card} p-5`}>
        <Link href="/login" className={button("accent", "lg", "w-full")}>
          {t.donation.loginToReserve}
          <Forward />
        </Link>
      </div>
    );
  }

  return null;
}
