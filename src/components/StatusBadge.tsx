// Small colored pill showing a donation or reservation status.
const styles: Record<string, string> = {
  // donations
  available: "bg-mint text-primary",
  reserved: "bg-accent/30 text-primary",
  expired: "bg-danger/10 text-danger",
  // reservations
  pending: "bg-accent/30 text-primary",
  confirmed: "bg-mint text-primary",
  cancelled: "bg-danger/10 text-danger",
  // both
  completed: "bg-surface text-muted",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
        styles[status] ?? "bg-surface text-muted"
      }`}
    >
      {status}
    </span>
  );
}
