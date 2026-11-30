// A number with its label and an icon (dashboards, impact, admin).
// Each card is its own <dl> (label + value), so put cards in a plain <div> grid.
export function StatCard({
  label,
  value,
  icon: Icon,
  tone = "default",
  hint,
}: {
  label: string;
  value: React.ReactNode;
  icon: React.ComponentType<{ className?: string }>;
  tone?: "default" | "highlight";
  hint?: React.ReactNode;
}) {
  const highlight = tone === "highlight";
  return (
    <div
      className={`flex items-start gap-3 rounded-2xl border p-4 shadow-card sm:gap-4 sm:p-5 ${
        highlight ? "border-accent/50 bg-accent/15" : "border-line bg-white"
      }`}
    >
      <span
        className={`hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl sm:flex ${
          highlight ? "bg-accent/40 text-accent-ink" : "bg-mint/60 text-primary"
        }`}
      >
        <Icon className="h-5 w-5" aria-hidden />
      </span>
      {/* dt before dd in the HTML (screen readers), number shown on top */}
      <dl className="flex min-w-0 flex-col-reverse">
        <dt className="mt-0.5 text-xs leading-snug text-muted sm:text-sm">{label}</dt>
        <dd className="font-heading text-2xl font-bold text-primary sm:text-3xl">{value}</dd>
      </dl>
      {hint}
    </div>
  );
}
