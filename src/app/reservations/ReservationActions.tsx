"use client";

// The buttons on a reservation card. Which ones show depends on role and status:
//   donor:    pending -> Confirm, Cancel     confirmed -> Mark as picked up, Cancel
//   receiver: pending/confirmed -> Cancel
import { useRouter } from "next/navigation";
import { useState } from "react";

type Action = "confirm" | "complete" | "cancel";

export function ReservationActions({
  reservationId,
  status,
  myRole,
}: {
  reservationId: number;
  status: string;
  myRole: "donor" | "receiver";
}) {
  const router = useRouter();
  const [pending, setPending] = useState<Action | null>(null);
  const [error, setError] = useState<string | null>(null);

  const actions: Action[] =
    myRole === "donor"
      ? status === "pending"
        ? ["confirm", "cancel"]
        : status === "confirmed"
          ? ["complete", "cancel"]
          : []
      : status === "pending" || status === "confirmed"
        ? ["cancel"]
        : [];

  if (actions.length === 0) return null;

  async function run(action: Action) {
    if (action === "cancel" && !window.confirm("Cancel this reservation?")) return;
    setPending(action);
    setError(null);
    try {
      const res = await fetch(`/api/reservations/${reservationId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "Something went wrong.");
      }
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setPending(null);
    }
  }

  const labels: Record<Action, string> = {
    confirm: "Confirm",
    complete: "Mark as picked up",
    cancel: "Cancel",
  };
  const styles: Record<Action, string> = {
    confirm: "bg-primary text-cream hover:bg-forest",
    complete: "bg-primary text-cream hover:bg-forest",
    cancel: "border border-danger/40 text-danger hover:bg-danger/5",
  };

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {actions.map((action) => (
          <button
            key={action}
            type="button"
            onClick={() => run(action)}
            disabled={pending !== null}
            className={`rounded-lg px-4 py-2 text-sm font-semibold disabled:opacity-60 ${styles[action]}`}
          >
            {pending === action ? "Saving…" : labels[action]}
          </button>
        ))}
      </div>
      {error && <p role="alert" className="mt-2 text-sm text-danger">{error}</p>}
    </div>
  );
}
