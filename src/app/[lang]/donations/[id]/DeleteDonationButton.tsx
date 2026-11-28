"use client";

// Asks for confirmation, calls DELETE /api/donations/[id], and shows the API's error if any.
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useI18n } from "@/i18n/client";

export function DeleteDonationButton({ donationId }: { donationId: number }) {
  const router = useRouter();
  const { t, errorText } = useI18n();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onDelete() {
    if (!window.confirm(t.donation.deleteConfirm)) return;
    setPending(true);
    setError(null);
    try {
      const res = await fetch(`/api/donations/${donationId}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(errorText(data));
        return;
      }
      router.push("/donations");
      router.refresh();
    } catch {
      setError(t.common.networkError);
    } finally {
      setPending(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={onDelete}
        disabled={pending}
        className="w-full rounded-lg border border-danger/40 px-5 py-2.5 font-semibold text-danger hover:bg-danger/5 disabled:opacity-60"
      >
        {pending ? t.donation.deleting : t.donation.delete}
      </button>
      {error && <p role="alert" className="mt-2 text-sm text-danger">{error}</p>}
    </div>
  );
}
