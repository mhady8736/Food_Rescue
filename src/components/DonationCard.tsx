// One donation in the browse grid. Clicking it opens the details page.
import Link from "next/link";
import { foodTypeLabel } from "@/lib/donation-rules";
import type { DonationListItem } from "@/lib/donations";
import { expiresInLabel, expiresSoon, formatPickupWindow } from "@/lib/format";
import { StatusBadge } from "@/components/StatusBadge";

export function DonationCard({
  donation: d,
  now,
  showStatus = false,
}: {
  donation: DonationListItem;
  now: Date;
  showStatus?: boolean;
}) {
  const soon = expiresSoon(d.expiryTime, now);

  return (
    <Link
      href={`/donations/${d.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-ink/10 bg-white transition hover:-translate-y-0.5 hover:shadow-md"
    >
      {d.imageUrl ? (
        // Donors can paste any image URL, so we use a plain <img> (next/image needs a host allow-list).
        // eslint-disable-next-line @next/next/no-img-element
        <img src={d.imageUrl} alt="" className="h-40 w-full object-cover" />
      ) : (
        <div className="flex h-24 items-end bg-forest px-4 pb-3">
          <span className="font-heading text-lg font-semibold text-mint">
            {foodTypeLabel(d.foodType)}
          </span>
        </div>
      )}

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-mint px-2.5 py-0.5 text-xs font-medium text-primary">
            {foodTypeLabel(d.foodType)}
          </span>
          {d.status === "available" && (
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                soon ? "bg-accent text-primary" : "bg-surface text-muted"
              }`}
            >
              {expiresInLabel(d.expiryTime, now)}
            </span>
          )}
          {showStatus && <StatusBadge status={d.status} />}
        </div>

        <div>
          <h3 className="text-lg font-semibold text-primary">
            {d.quantity} {d.unit}
          </h3>
          <p className="mt-1 line-clamp-2 text-sm text-muted">{d.description}</p>
        </div>

        <dl className="mt-auto space-y-1.5 text-sm">
          <div className="flex gap-2">
            <dt className="sr-only">Donor</dt>
            <dd className="font-medium">
              {d.donor.name}
              {d.donor.ratingCount > 0 && (
                <span className="ml-1 font-normal text-muted">
                  ★ {d.donor.ratingAverage.toFixed(1)}
                </span>
              )}
            </dd>
          </div>
          <div>
            <dt className="sr-only">Pickup window</dt>
            <dd className="text-muted">🕒 {formatPickupWindow(d.pickupStart, d.pickupEnd)}</dd>
          </div>
          <div className="flex items-start justify-between gap-3">
            <dt className="sr-only">Address</dt>
            <dd className="line-clamp-1 text-muted">📍 {d.address}</dd>
            {d.distanceKm !== null && (
              <dd className="shrink-0 font-medium text-forest">{d.distanceKm} km</dd>
            )}
          </div>
        </dl>
      </div>
    </Link>
  );
}
