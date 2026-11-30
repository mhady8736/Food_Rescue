// One donation in a grid (landing, browse, dashboard, public profile). The whole card links to
// the details page. Design: photo (16:10) with the food type and time left on top, then the
// donor, the description, quantity / pickup time / address, and a full-width button.
import { Clock, MapPin, Package, Star, Timer } from "lucide-react";
import Link from "next/link";
import { DonationPhoto } from "@/components/DonationPhoto";
import { StatusBadge } from "@/components/StatusBadge";
import { button } from "@/components/ui/button";
import { card, cardHover } from "@/components/ui/styles";
import { fmt } from "@/i18n/core";
import { expiresSoon } from "@/i18n/format";
import { getI18n } from "@/i18n/server";
import type { DonationListItem } from "@/lib/donations";

export async function DonationCard({
  donation: d,
  now,
  showStatus = false,
}: {
  donation: DonationListItem;
  now: Date;
  showStatus?: boolean;
}) {
  const { t, f } = await getI18n();
  const soon = expiresSoon(d.expiryTime, now);

  return (
    <Link href={`/donations/${d.id}`} className={`group flex flex-col overflow-hidden ${card} ${cardHover}`}>
      <div className="relative aspect-[16/10] overflow-hidden bg-surface">
        <DonationPhoto
          imageFile={d.imageFile}
          foodType={d.foodType}
          alt={fmt(t.donation.photoAlt, { food: f.food(d.foodType) })}
          className="h-full w-full transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-x-3 top-3 flex flex-wrap items-start justify-between gap-2">
          <span className="rounded-full bg-mint px-3 py-1 text-xs font-semibold text-mint-ink shadow-sm">
            {f.food(d.foodType)}
          </span>
          {d.status === "available" ? (
            <span
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold shadow-sm ${
                soon ? "bg-[#ffdad6] text-danger" : "bg-accent-soft text-accent-ink"
              }`}
            >
              <Timer className="h-3.5 w-3.5" aria-hidden />
              {f.expiresIn(d.expiryTime, now)}
            </span>
          ) : (
            showStatus && <span className="rounded-full bg-white"><StatusBadge status={d.status} /></span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-muted">
          <span className="sr-only">{t.donation.donorLabel}: </span>
          <span className="min-w-0 truncate font-medium"><bdi>{d.donor.name}</bdi></span>
          {d.donor.ratingCount > 0 && (
            <span className="inline-flex shrink-0 items-center gap-1 font-medium text-ink">
              <Star className="h-3.5 w-3.5 fill-accent text-accent" aria-hidden />
              {f.number(Number(d.donor.ratingAverage.toFixed(1)))}
              <span className="text-muted">({f.number(d.donor.ratingCount)})</span>
            </span>
          )}
        </div>

        {/* dir="auto": the text keeps its own direction (so "…" lands at its end); rtl:text-right ltr:text-left still lines it up with an Arabic page */}
        <h3 dir="auto" className="line-clamp-2 text-lg font-semibold leading-snug text-ink transition-colors group-hover:text-secondary rtl:text-right ltr:text-left">
          {d.description}
        </h3>

        <dl className="mt-auto space-y-2 text-sm text-muted">
          <div className="flex items-center gap-2">
            <dt className="sr-only">{t.donationForm.quantity}</dt>
            <Package className="h-4 w-4 shrink-0" aria-hidden />
            <dd className="font-medium text-ink">{f.quantity(d.quantity, d.unit)}</dd>
          </div>
          <div className="flex items-start gap-2">
            <dt className="sr-only">{t.donation.pickupLabel}</dt>
            <Clock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            <dd>{f.pickupWindow(d.pickupStart, d.pickupEnd)}</dd>
          </div>
          <div className="flex items-start gap-2">
            <dt className="sr-only">{t.donation.addressLabel}</dt>
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-subtle" aria-hidden />
            <dd className="line-clamp-1 flex-1">
              <bdi>{d.address}</bdi>
              {d.distanceKm !== null && <> · {fmt(t.common.km, { km: f.number(d.distanceKm) })}</>}
            </dd>
          </div>
        </dl>
      </div>

      <div className="px-5 pb-5">
        {/* looks like a button; the whole card is the link */}
        <span className={button("primary", "md", "w-full")}>{t.home.viewDetails}</span>
      </div>
    </Link>
  );
}
