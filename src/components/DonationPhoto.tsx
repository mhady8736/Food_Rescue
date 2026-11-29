// A donation's photo, or (no photo) a simple placeholder: an icon and a soft color per food type.
// No hooks, so it works in server and client components alike. Size it with `className`.
import { photoUrl } from "@/lib/photo-url";

const PLACEHOLDER: Record<string, { icon: string; bg: string }> = {
  cooked_meals: { icon: "🍲", bg: "bg-[#f6e3cf]" },
  bakery: { icon: "🥖", bg: "bg-[#f3e6c8]" },
  fruits_vegetables: { icon: "🥕", bg: "bg-[#dff0d5]" },
  dairy: { icon: "🥛", bg: "bg-[#e4eef5]" },
  meat_poultry: { icon: "🍗", bg: "bg-[#f5ddd5]" },
  canned_goods: { icon: "🥫", bg: "bg-[#efdcdc]" },
  dry_goods: { icon: "🌾", bg: "bg-[#efe9d6]" },
  beverages: { icon: "🧃", bg: "bg-[#dcefea]" },
  other: { icon: "🍽️", bg: "bg-surface" },
};

export function DonationPhoto({
  imageFile,
  foodType,
  alt,
  className = "",
  iconClass = "text-5xl",
  label,
}: {
  imageFile: string | null;
  foodType: string;
  /** Describes the photo, e.g. "Photo of Bakery & bread". */
  alt: string;
  className?: string;
  iconClass?: string;
  /** Optional text under the icon (e.g. the food type) when there is no photo. */
  label?: string;
}) {
  if (imageFile) {
    // eslint-disable-next-line @next/next/no-img-element -- our own route serves it; no remote host to allow-list
    return <img src={photoUrl(imageFile)} alt={alt} loading="lazy" className={`object-cover ${className}`} />;
  }
  const p = PLACEHOLDER[foodType] ?? PLACEHOLDER.other;
  return (
    <div className={`flex flex-col items-center justify-center gap-1 ${p.bg} ${className}`} aria-hidden>
      <span className={`leading-none ${iconClass}`}>{p.icon}</span>
      {label && <span className="text-sm font-medium text-forest">{label}</span>}
    </div>
  );
}
