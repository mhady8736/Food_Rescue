"use client";

// Small pill with a colored dot showing a donation, reservation or user status (label translated).
import { useI18n } from "@/i18n/client";

const styles: Record<string, { pill: string; dot: string }> = {
  // good / open
  available: { pill: "bg-mint/70 text-primary", dot: "bg-forest" },
  confirmed: { pill: "bg-mint/70 text-primary", dot: "bg-forest" },
  active: { pill: "bg-mint/70 text-primary", dot: "bg-forest" },
  // waiting
  reserved: { pill: "bg-accent/25 text-accent-ink", dot: "bg-accent-strong" },
  pending: { pill: "bg-accent/25 text-accent-ink", dot: "bg-accent-strong" },
  // done
  completed: { pill: "bg-surface text-muted", dot: "bg-muted" },
  // ended badly
  expired: { pill: "bg-danger/8 text-danger", dot: "bg-danger" },
  cancelled: { pill: "bg-danger/8 text-danger", dot: "bg-danger" },
  removed: { pill: "bg-danger/8 text-danger", dot: "bg-danger" },
  suspended: { pill: "bg-danger/8 text-danger", dot: "bg-danger" },
};

export function StatusBadge({ status }: { status: string }) {
  const { f } = useI18n();
  const s = styles[status] ?? { pill: "bg-surface text-muted", dot: "bg-muted" };
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${s.pill}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} aria-hidden />
      {f.status(status)}
    </span>
  );
}
