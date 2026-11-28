// /donations/[id]: full details. The owner sees Edit/Delete and who reserved it;
// receivers see "Reserve now" and, after reserving, their reservation status.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { StatusBadge } from "@/components/StatusBadge";
import { fmt, plural } from "@/i18n/core";
import { expiresSoon } from "@/i18n/format";
import { getI18n, pageTitle } from "@/i18n/server";
import { getCurrentUser } from "@/lib/auth";
import { type DonationDetails, getDonation } from "@/lib/donations";
import { canSeePhone, getActiveReservation, getMyLatestReservation } from "@/lib/reservations";
import { DeleteDonationButton } from "./DeleteDonationButton";
import { ReserveButton } from "./ReserveButton";

export async function generateMetadata(): Promise<Metadata> {
  return { title: await pageTitle("donation") };
}

export default async function DonationPage({ params }: PageProps<"/[lang]/donations/[id]">) {
  const { t } = await getI18n();

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
      <Link href="/donations" className="text-sm font-medium text-forest hover:underline">
        {t.donation.back}
      </Link>
      <Suspense fallback={<div className="mt-6 h-112 animate-pulse rounded-2xl bg-surface" />}>
        <Details params={params} />
      </Suspense>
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
  // Removed by an admin: only the donor and admins can still open it.
  if (donation.status === "removed" && user?.id !== donation.donorId && user?.role !== "admin") notFound();

  const now = new Date();
  const d = donation;

  return (
    <article className="mt-6 grid gap-8 lg:grid-cols-[1fr_20rem]">
      <div className="min-w-0">
        {d.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={d.imageUrl} alt="" className="h-64 w-full rounded-2xl object-cover sm:h-80" />
        ) : (
          <div className="flex h-40 items-end rounded-2xl bg-forest p-6">
            <span className="font-heading text-2xl font-semibold text-mint">{f.food(d.foodType)}</span>
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-mint px-2.5 py-0.5 text-xs font-medium text-primary">
            {f.food(d.foodType)}
          </span>
          <StatusBadge status={d.status} />
          {d.status === "available" && (
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                expiresSoon(d.expiryTime, now) ? "bg-accent text-primary" : "bg-surface text-muted"
              }`}
            >
              {f.expiresIn(d.expiryTime, now)}
            </span>
          )}
        </div>

        <h1 className="mt-3 text-3xl font-bold text-primary sm:text-4xl">
          {f.quantityOf(d.quantity, d.unit, d.foodType)}
        </h1>
        <p dir="auto" className="mt-4 whitespace-pre-line rtl:text-right leading-relaxed">{d.description}</p>

        <dl className="mt-8 grid gap-4 sm:grid-cols-2">
          <Info label={t.donation.pickupWindow} value={f.pickupWindow(d.pickupStart, d.pickupEnd)} />
          <Info label={t.donation.expires} value={f.dateTime(d.expiryTime)} />
          <Info
            label={t.donation.address}
            value={
              <a
                href={`https://www.google.com/maps?q=${d.lat},${d.lng}`}
                target="_blank"
                rel="noreferrer"
                title={t.donation.openInMaps}
                className="text-forest underline-offset-4 hover:underline"
              >
                <bdi>{d.address}</bdi>{" "}
                <span aria-hidden className="inline-block rtl:-scale-x-100">↗</span>
              </a>
            }
          />
          <Info label={t.donation.posted} value={f.dateTime(d.createdAt)} />
        </dl>

        {d.notes && (
          <div className="mt-8 rounded-2xl bg-surface p-5">
            <h2 className="text-sm font-semibold text-forest">{t.donation.notesTitle}</h2>
            <p dir="auto" className="mt-1 whitespace-pre-line rtl:text-right">{d.notes}</p>
          </div>
        )}
      </div>

      <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
        <div className="rounded-2xl border border-ink/10 bg-white p-5">
          <p className="text-xs uppercase tracking-wide text-muted">{t.donation.donatedBy}</p>
          <Link
            href={`/users/${d.donor.id}`}
            dir="auto"
            className="mt-1 block rtl:text-right font-heading text-xl font-semibold text-primary hover:underline"
          >
            {d.donor.name}
          </Link>
          <p className="mt-1 text-sm text-muted">
            {d.donor.ratingCount > 0
              ? plural(locale, t.donation.reviews, d.donor.ratingCount, {
                  rating: f.number(Number(d.donor.ratingAverage.toFixed(1))),
                })
              : t.donation.noReviews}
          </p>
        </div>
        <Actions donation={d} user={user} />
      </aside>
    </article>
  );
}

function Info({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-xl bg-surface p-4">
      <dt className="text-xs uppercase tracking-wide text-muted">{label}</dt>
      <dd className="mt-1 font-medium">{value}</dd>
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
      <div className="space-y-3 rounded-2xl bg-surface p-5">
        <p className="text-sm font-medium">{t.donation.yourDonation}</p>
        {active && (
          <div className="rounded-xl bg-white p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs uppercase tracking-wide text-muted">{t.donation.reservedBy}</p>
              <StatusBadge status={active.status} />
            </div>
            <p dir="auto" className="mt-1 rtl:text-right font-heading text-lg font-semibold text-primary">{active.receiver.name}</p>
            <p className="mt-1 text-sm">
              {canSeePhone(active.status) && active.receiver.phone ? (
                <a href={`tel:${active.receiver.phone}`} className="text-forest hover:underline">
                  📞 <span dir="ltr">{active.receiver.phone}</span>
                </a>
              ) : (
                <span className="text-muted">{t.donation.phoneAfterConfirm}</span>
              )}
            </p>
            <Link href="/reservations" className="mt-3 inline-block text-sm font-medium text-forest hover:underline">
              {t.donation.manageReservations}
            </Link>
          </div>
        )}
        {canEdit && !active && (
          <Link
            href={`/donations/${donation.id}/edit`}
            className="block w-full rounded-lg bg-primary px-5 py-2.5 text-center font-semibold text-cream hover:bg-forest"
          >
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
        <div className="rounded-2xl bg-mint/40 p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-semibold text-primary">{t.donation.yourReservation}</p>
            <StatusBadge status={mine.status} />
          </div>
          <p className="mt-2 text-sm">{text}</p>
          <Link href="/reservations" className="mt-3 inline-block text-sm font-medium text-forest hover:underline">
            {t.donation.goToReservations}
          </Link>
        </div>
      );
    }

    if (donation.status === "available") return <ReserveButton donationId={donation.id} />;
  }

  if (donation.status !== "available") {
    return (
      <p className="rounded-2xl bg-surface p-5 text-sm text-muted">
        {fmt(t.donation.notReservable, { status: f.status(donation.status) })}
      </p>
    );
  }

  if (!user) {
    return (
      <Link
        href="/login"
        className="block rounded-lg bg-accent px-5 py-3 text-center font-semibold text-primary hover:brightness-95"
      >
        {t.donation.loginToReserve}
      </Link>
    );
  }

  return null;
}
