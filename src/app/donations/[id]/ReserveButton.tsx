"use client";

// "Reserve now" for receivers: POST /api/reservations, then reload the page data
// so the details page shows the new reservation status.
import { useRouter } from "next/navigation";
import { useState } from "react";

export function ReserveButton({ donationId }: { donationId: number }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function reserve() {
    setPending(true);
    setError(null);
    try {
      const res = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ donationId }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "Couldn't reserve this donation.");
        router.refresh(); // e.g. someone else just reserved it: show the new state
        return;
      }
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={reserve}
        disabled={pending}
        className="w-full rounded-lg bg-accent px-5 py-3 font-semibold text-primary hover:brightness-95 disabled:opacity-60"
      >
        {pending ? "Reserving…" : "Reserve now"}
      </button>
      {error && <p role="alert" className="mt-2 text-sm text-danger">{error}</p>}
      <p className="mt-2 text-center text-xs text-muted">
        The donor will confirm, then you&apos;ll see their phone number.
      </p>
    </div>
  );
}
