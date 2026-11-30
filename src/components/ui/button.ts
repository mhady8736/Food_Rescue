// One button style for the whole app. Returns class names, so it works on <button> and <Link>:
//   <Link href="/register" className={button("accent", "lg")}>…</Link>
//   <button className={button("secondary", "sm", "w-full")}>…</button>
export type ButtonVariant = "primary" | "accent" | "secondary" | "ghost" | "danger" | "dangerSolid" | "light";
export type ButtonSize = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl font-semibold " +
  "transition-colors duration-150 disabled:pointer-events-none disabled:opacity-60";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-primary text-cream shadow-sm hover:bg-forest",
  accent: "bg-accent text-primary shadow-sm hover:bg-accent-strong",
  secondary: "border border-line bg-white text-primary shadow-sm hover:border-forest/30 hover:bg-surface",
  ghost: "text-forest hover:bg-forest/5",
  danger: "border border-danger/30 bg-white text-danger hover:bg-danger/5",
  dangerSolid: "bg-danger text-white shadow-sm hover:bg-danger/90", // final, destructive actions
  light: "border border-cream/25 text-cream hover:bg-cream/10", // on dark backgrounds
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 text-sm",
  md: "h-11 px-5 text-sm",
  lg: "h-12 px-6 text-base",
};

export function button(variant: ButtonVariant = "primary", size: ButtonSize = "md", extra = "") {
  return `${base} ${variants[variant]} ${sizes[size]} ${extra}`.trim();
}
