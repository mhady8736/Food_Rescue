// One donation in a grid (browse, dashboard, public profile). The whole card links to the details page.
import { Clock, MapPin, Navigation, Star } from "lucide-react";
import Link from "next/link";
import { DonationPhoto } from "@/components/DonationPhoto";
import { StatusBadge } from "@/components/StatusBadge";
import { card, cardHover } from "@/components/ui/styles";
import { fmt, plural } from "@/i18n/core";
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
  const { t, f, locale } = await getI18n();
  const soon = expiresSoon(d.expiryTime, now);

  return (
    <Link href={`/donations/${d.id}`} className={`group flex flex-col overflow-hidden ${card} ${cardHover}`}>
      <div className="relative">
        <DonationPhoto
          imageFile={d.imageFile}
          foodType={d.foodType}
          alt={fmt(t.donation.photoAlt, { food: f.food(d.foodType) })}
          className="h-44 w-full transition-transform duration-300 group-hover:scale-[1.02]"
        />
        <div className="absolute inset-x-3 top-3 flex flex-wrap items-start justify-between gap-2">
          <span className="rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-primary shadow-sm backdrop-blur">
            {f.food(d.foodType)}
          </span>
          {d.status === "available" ? (
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold shadow-sm ${
                soon ? "bg-accent text-primary" : "bg-white/95 text-muted backdrop-blur"
              }`}
            >
              <Clock className="h-3.5 w-3.5" aria-hidden />
              {f.expiresIn(d.expiryTime, now)}
            </span>
          ) : (
            showStatus && <StatusBadge status={d.status} />
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div>
          <h3 className="text-lg font-semibold tracking-tight text-primary">{f.quantity(d.quantity, d.unit)}</h3>
          {/* dir="auto": the text keeps its own direction (so "…" lands at its end); rtl:text-right ltr:text-left still lines it up with an Arabic page */}
          <p dir="auto" className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted rtl:text-right ltr:text-left">{d.description}</p>
        </div>

        <dl className="mt-auto space-y-2 border-t border-line pt-3 text-sm">
          <div className="flex items-center justify-between gap-2">
            <dt className="sr-only">{t.donation.donorLabel}</dt>
            <dd className="min-w-0 truncate font-medium text-ink">
              <bdi>{d.donor.name}</bdi>
            </dd>
            {d.donor.ratingCount > 0 && (
              <dd className="inline-flex shrink-0 items-center gap-1 text-xs text-muted">
                <Star className="h-3.5 w-3.5 fill-accent text-accent" aria-hidden />
                {plural(locale, t.donation.reviews, d.donor.ratingCount, {
                  rating: f.number(Number(d.donor.ratingAverage.toFixed(1))),
                }).replace(/^★\s*/, "")}
              </dd>
            )}
          </div>
          <div className="flex items-start gap-2 text-muted">
            <dt className="sr-only">{t.donation.pickupLabel}</dt>
            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-forest/70" aria-hidden />
            <dd>{f.pickupWindow(d.pickupStart, d.pickupEnd)}</dd>
          </div>
          <div className="flex items-start gap-2 text-muted">
            <dt className="sr-only">{t.donation.addressLabel}</dt>
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-forest/70" aria-hidden />
            <dd className="line-clamp-1 flex-1"><bdi>{d.address}</bdi></dd>
            {d.distanceKm !== null && (
              <dd className="inline-flex shrink-0 items-center gap-1 rounded-full bg-mint/60 px-2 py-0.5 text-xs font-semibold text-primary">
                <Navigation className="h-3 w-3" aria-hidden />
                {fmt(t.common.km, { km: f.number(d.distanceKm) })}
              </dd>
            )}
          </div>
        </dl>
      </div>
    </Link>
  );
}
