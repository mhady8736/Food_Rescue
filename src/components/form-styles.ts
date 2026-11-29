// Shared Tailwind classes so every form looks the same (same design system as ui/button.ts).
import { button } from "@/components/ui/button";

export const labelClass = "mb-1.5 block text-sm font-medium text-ink";

export const inputClass =
  "w-full rounded-xl border border-line bg-white px-4 py-2.5 text-ink shadow-sm transition-colors " +
  "placeholder:text-muted/70 hover:border-forest/30 " +
  "focus:border-forest focus:outline-none focus:ring-4 focus:ring-mint/60";

export const primaryButtonClass = button("primary", "lg", "w-full");

export const errorBoxClass =
  "rounded-xl border border-danger/20 bg-danger/5 px-4 py-3 text-sm text-danger";
