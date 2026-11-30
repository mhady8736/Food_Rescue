// A donation's photo. The donor's uploaded photo always comes first; without one we show a
// stock photo of the food type (public/images/food, see CREDITS.md). That fallback is decorative
// (alt=""), because the food type is always written next to it.
// fallback="icon" shows a plain icon tile instead (the photo picker's "no photo yet" state).
// No hooks, so it works in server and client components alike. Size it with `className`.
import { FOOD_TYPES } from "@/lib/donation-rules";
import { photoUrl } from "@/lib/photo-url";

const ICONS: Record<string, string> = {
  cooked_meals: "🍲",
  bakery: "🥖",
  fruits_vegetables: "🥕",
  dairy: "🥛",
  meat_poultry: "🍗",
  canned_goods: "🥫",
  dry_goods: "🌾",
  beverages: "🧃",
  other: "🍽️",
};

/** The stock photo for a food type (unknown types use "other"). */
export function foodTypePhoto(foodType: string) {
  return `/images/food/${(FOOD_TYPES as readonly string[]).includes(foodType) ? foodType : "other"}.webp`;
}

export function DonationPhoto({
  imageFile,
  foodType,
  alt,
  className = "",
  iconClass = "text-5xl",
  label,
  fallback = "photo",
}: {
  imageFile: string | null;
  foodType: string;
  /** Describes the uploaded photo, e.g. "Photo of Bakery & bread". */
  alt: string;
  className?: string;
  iconClass?: string;
  /** Text under the icon (fallback="icon" only). */
  label?: string;
  fallback?: "photo" | "icon";
}) {
  if (imageFile) {
    // eslint-disable-next-line @next/next/no-img-element -- our own route serves it; no remote host to allow-list
    return <img src={photoUrl(imageFile)} alt={alt} loading="lazy" className={`object-cover ${className}`} />;
  }
  if (fallback === "photo") {
    // eslint-disable-next-line @next/next/no-img-element -- small static WebP files, already sized
    return <img src={foodTypePhoto(foodType)} alt="" loading="lazy" className={`bg-surface object-cover ${className}`} />;
  }
  return (
    <div className={`flex flex-col items-center justify-center gap-1 bg-surface ${className}`} aria-hidden>
      <span className={`leading-none ${iconClass}`}>{ICONS[foodType] ?? ICONS.other}</span>
      {label && <span className="text-sm font-medium text-forest">{label}</span>}
    </div>
  );
}
