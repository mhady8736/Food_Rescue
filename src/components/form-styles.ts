// Shared Tailwind classes so every form looks the same (same design system as ui/button.ts).
// Inputs: 52px tall, 16px corners, a soft grey fill; focus = white, dark border + a soft mint ring.
import { button } from "@/components/ui/button";

export const labelClass = "mb-1.5 block text-sm font-medium text-ink";

export const inputClass =
  "min-h-[52px] w-full rounded-2xl border border-transparent bg-surface px-[18px] py-3 text-ink transition-[border-color,box-shadow,background-color] " +
  "placeholder:text-subtle hover:border-forest/15 " +
  "focus:border-primary focus:bg-white focus:outline-none focus:ring-[3px] focus:ring-mint/60";

export const primaryButtonClass = button("primary", "lg", "w-full");

export const errorBoxClass =
  "rounded-2xl border border-danger/25 bg-danger/[0.06] px-4 py-3 text-sm text-danger";
