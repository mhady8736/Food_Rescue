"use client";

// Small colored pill showing a donation, reservation or user status (label translated).
import { useI18n } from "@/i18n/client";

const styles: Record<string, string> = {
  // donations
  available: "bg-mint text-primary",
  reserved: "bg-accent/30 text-primary",
  expired: "bg-danger/10 text-danger",
  removed: "bg-danger/10 text-danger",
  // reservations
  pending: "bg-accent/30 text-primary",
  confirmed: "bg-mint text-primary",
  cancelled: "bg-danger/10 text-danger",
  // both
  completed: "bg-surface text-muted",
  // users
  active: "bg-mint text-primary",
  suspended: "bg-danger/10 text-danger",
};

export function StatusBadge({ status }: { status: string }) {
  const { f } = useI18n();
  return (
    <span
      className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${
        styles[status] ?? "bg-surface text-muted"
      }`}
    >
      {f.status(status)}
    </span>
  );
}
