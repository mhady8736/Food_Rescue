// /donations/[id]: full details. The owner sees Edit/Delete; receivers see "Reserve now"
// (disabled until reservations are built in the next step).
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { StatusBadge } from "@/components/StatusBadge";
import { getCurrentUser } from "@/lib/auth";
import { foodTypeLabel } from "@/lib/donation-rules";
import { type DonationDetails, getDonation } from "@/lib/donations";
import { expiresInLabel, expiresSoon, formatDateTime, formatPickupWindow } from "@/lib/format";
import { DeleteDonationButton } from "./DeleteDonationButton";

export default function DonationPage({ params }: PageProps<"/donations/[id]">) {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
      <Link href="/donations" className="text-sm font-medium text-forest hover:underline">
        ← Back to all food
      </Link>
      <Suspense fallback={<div className="mt-6 h-[28rem] animate-pulse rounded-2xl bg-surface" />}>
        <Details params={params} />
      </Suspense>
    </main>
  );
}

async function Details({ params }: { params: PageProps<"/donations/[id]">["params"] }) {
  const { id } = await params;
  await connection();

  const donationId = Number(id);
  if (!Number.isInteger(donationId) || donationId <= 0) notFound();

  const [donation, user] = await Promise.all([getDonation(donationId), getCurrentUser()]);
  if (!donation) notFound();

  const now = new Date();
  const d = donation;

  return (
    <article className="mt-6 grid gap-8 lg:grid-cols-[1fr_20rem]">
      <div>
        {d.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={d.imageUrl} alt="" className="h-64 w-full rounded-2xl object-cover sm:h-80" />
        ) : (
          <div className="flex h-40 items-end rounded-2xl bg-forest p-6">
            <span className="font-heading text-2xl font-semibold text-mint">
              {foodTypeLabel(d.foodType)}
            </span>
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-mint px-2.5 py-0.5 text-xs font-medium text-primary">
            {foodTypeLabel(d.foodType)}
          </span>
          <StatusBadge status={d.status} />
          {d.status === "available" && (
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                expiresSoon(d.expiryTime, now) ? "bg-accent text-primary" : "bg-surface text-muted"
              }`}
            >
              {expiresInLabel(d.expiryTime, now)}
            </span>
          )}
        </div>

        <h1 className="mt-3 text-3xl font-bold text-primary sm:text-4xl">
          {d.quantity} {d.unit} of {foodTypeLabel(d.foodType).toLowerCase()}
        </h1>
        <p className="mt-4 whitespace-pre-line leading-relaxed">{d.description}</p>

        <dl className="mt-8 grid gap-4 sm:grid-cols-2">
          <Info label="Pickup window" value={formatPickupWindow(d.pickupStart, d.pickupEnd)} />
          <Info label="Expires" value={formatDateTime(d.expiryTime)} />
          <Info
            label="Address"
            value={
              <a
                href={`https://www.google.com/maps?q=${d.lat},${d.lng}`}
                target="_blank"
                rel="noreferrer"
                className="text-forest underline-offset-4 hover:underline"
              >
                {d.address} ↗
              </a>
            }
          />
          <Info label="Posted" value={formatDateTime(d.createdAt)} />
        </dl>

        {d.notes && (
          <div className="mt-8 rounded-2xl bg-surface p-5">
            <h2 className="text-sm font-semibold text-forest">Notes from the donor</h2>
            <p className="mt-1 whitespace-pre-line">{d.notes}</p>
          </div>
        )}
      </div>

      <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
        <div className="rounded-2xl border border-ink/10 bg-white p-5">
          <p className="text-xs uppercase tracking-wide text-muted">Donated by</p>
          <p className="mt-1 font-heading text-xl font-semibold text-primary">{d.donor.name}</p>
          <p className="mt-1 text-sm text-muted">
            {d.donor.ratingCount > 0
              ? `★ ${d.donor.ratingAverage.toFixed(1)} (${d.donor.ratingCount} ${d.donor.ratingCount === 1 ? "review" : "reviews"})`
              : "No reviews yet"}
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

function Actions({
  donation,
  user,
}: {
  donation: DonationDetails;
  user: Awaited<ReturnType<typeof getCurrentUser>>;
}) {
  const isOwner = user?.id === donation.donorId;

  if (isOwner) {
    const canEdit = donation.status === "available";
    const canDelete = donation.status !== "reserved";
    return (
      <div className="space-y-3 rounded-2xl bg-surface p-5">
        <p className="text-sm font-medium">This is your donation.</p>
        {canEdit && (
          <Link
            href={`/donations/${donation.id}/edit`}
            className="block w-full rounded-lg bg-primary px-5 py-2.5 text-center font-semibold text-cream hover:bg-forest"
          >
            Edit
          </Link>
        )}
        {canDelete ? (
          <DeleteDonationButton donationId={donation.id} />
        ) : (
          <p className="text-sm text-muted">It&apos;s reserved, so it can&apos;t be edited or deleted.</p>
        )}
      </div>
    );
  }

  if (donation.status !== "available") {
    return (
      <p className="rounded-2xl bg-surface p-5 text-sm text-muted">
        This donation is {donation.status} and can&apos;t be reserved.
      </p>
    );
  }

  if (!user) {
    return (
      <Link
        href="/login"
        className="block rounded-lg bg-accent px-5 py-3 text-center font-semibold text-primary hover:brightness-95"
      >
        Log in to reserve
      </Link>
    );
  }

  if (user.role === "receiver") {
    return (
      <div>
        <button
          type="button"
          disabled
          className="w-full cursor-not-allowed rounded-lg bg-accent px-5 py-3 font-semibold text-primary opacity-60"
        >
          Reserve now
        </button>
        <p className="mt-2 text-center text-xs text-muted">Reservations are coming soon.</p>
      </div>
    );
  }

  return null;
}
