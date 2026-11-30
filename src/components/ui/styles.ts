// Shared surface styles (same look everywhere).
export const card = "rounded-2xl border border-line bg-white shadow-card";
export const cardHover = "transition duration-200 hover:-translate-y-0.5 hover:border-forest/20 hover:shadow-lift";
export const sectionTitle = "text-lg font-semibold tracking-tight text-primary sm:text-xl";

/** Dictionary strings sometimes carry an arrow ("Back to all food ←"); with an icon next to it we drop it. */
export const noArrow = (text: string) => text.replace(/^\s*[←→]\s*|\s*[←→]\s*$/g, "");
