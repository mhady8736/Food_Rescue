"use client";

// Map view of /donations: one pin per available donation. Clicking a pin shows the food
// type, quantity, time left and a link to the details page. If the visitor shared their
// location, it is shown and the map starts there; otherwise it starts on Cairo.
// Browser only: loaded through MapLoaders.tsx (dynamic import, ssr: false).
import Link from "next/link";
import { CircleMarker, MapContainer, Marker, Popup, Tooltip } from "react-leaflet";
import { DonationPhoto } from "@/components/DonationPhoto";
import { useI18n } from "@/i18n/client";
import { BaseLayers, CAIRO, pinIcon } from "./mapShared";

export type DonationMarker = {
  id: number;
  lat: number;
  lng: number;
  food: string; // already translated
  quantity: string; // already formatted ("12 kg")
  expires: string; // "Expires in 5 hrs"
  soon: boolean;
  foodType: string; // stored value, for the placeholder
  imageFile: string | null;
};

const normalPin = pinIcon("#1a4331");
const soonPin = pinIcon("#e07b2e");

export default function DonationsMap({
  markers,
  user,
}: {
  markers: DonationMarker[];
  user: { lat: number; lng: number } | null;
}) {
  const { t, dir } = useI18n();
  const center = user ?? CAIRO;

  return (
    // Leaflet positions everything itself and expects a left-to-right container;
    // the text inside popups follows the page direction again.
    <div dir="ltr" className="h-full w-full">
      <MapContainer
        center={[center.lat, center.lng]}
        zoom={user ? 12 : 11}
        zoomControl={false}
        attributionControl={false}
        scrollWheelZoom={false}
        className="h-full w-full"
        aria-label={t.map.browseLabel}
      >
        <BaseLayers />

        {markers.map((m) => (
          <Marker
            key={m.id}
            position={[m.lat, m.lng]}
            icon={m.soon ? soonPin : normalPin}
            title={`${m.food} · ${m.quantity}`}
            alt={`${m.food} · ${m.quantity}`}
          >
            <Popup>
              {/* [&_p]:m-0!: Leaflet gives every <p> in a popup a big margin */}
              <div dir={dir} className="flex min-w-40 flex-col items-start gap-1 text-start font-sans [&_p]:m-0!">
                <DonationPhoto imageFile={m.imageFile} foodType={m.foodType} alt="" className="mb-1 h-24 w-44 rounded-md" iconClass="text-3xl" />
                <p className="text-xs font-medium text-forest">{m.food}</p>
                <p className="font-heading text-base font-semibold text-primary">{m.quantity}</p>
                <p className={`text-xs ${m.soon ? "font-semibold text-[#b4561a]" : "text-muted"}`}>{m.expires}</p>
                <Link href={`/donations/${m.id}`} className="inline-block pt-1 text-sm font-semibold text-forest underline">
                  {t.map.viewDetails}
                </Link>
              </div>
            </Popup>
          </Marker>
        ))}

        {user && (
          <CircleMarker
            center={[user.lat, user.lng]}
            radius={9}
            pathOptions={{ color: "#ffffff", weight: 3, fillColor: "#2563eb", fillOpacity: 1 }}
          >
            <Tooltip direction="top" offset={[0, -8]}>
              <span dir={dir}>{t.map.youAreHere}</span>
            </Tooltip>
          </CircleMarker>
        )}
      </MapContainer>
    </div>
  );
}
