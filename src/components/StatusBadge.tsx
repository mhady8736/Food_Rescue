// Small colored pill showing a donation's status.
const styles: Record<string, string> = {
  available: "bg-mint text-primary",
  reserved: "bg-accent/30 text-primary",
  completed: "bg-surface text-muted",
  expired: "bg-danger/10 text-danger",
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
