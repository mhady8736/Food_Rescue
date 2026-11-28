"use client";

// Admin buttons. Each asks for confirmation, calls the admin API, then refreshes the page
// (so the list and the counters show the change).
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useI18n } from "@/i18n/client";
import { fmt } from "@/i18n/core";

/** Shared: run one request with pending + error state. */
function useAdminRequest() {
  const router = useRouter();
  const { t, errorText } = useI18n();
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function run(key: string, url: string, init: RequestInit) {
    setPending(key);
    setError(null);
    try {
      const res = await fetch(url, { ...init, headers: { "Content-Type": "application/json" } });
      if (!res.ok) setError(errorText(await res.json().catch(() => ({}))));
      router.refresh();
    } catch {
      setError(t.common.networkError);
    } finally {
      setPending(null);
    }
  }
  return { pending, error, run };
}

const buttonBase = "whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-semibold disabled:opacity-60";

export function AdminUserActions({ userId, name, status }: { userId: number; name: string; status: string }) {
  const { t } = useI18n();
  const { pending, error, run } = useAdminRequest();
  const suspended = status === "suspended";

  function toggle() {
    if (!suspended && !window.confirm(fmt(t.admin.suspendConfirm, { name }))) return;
    run("status", `/api/admin/users/${userId}`, {
      method: "PATCH",
      body: JSON.stringify({ status: suspended ? "active" : "suspended" }),
    });
  }

  return (
    <div className="sm:text-end">
      <button
        type="button"
        onClick={toggle}
        disabled={pending !== null}
        className={`${buttonBase} ${
          suspended ? "bg-primary text-cream hover:bg-forest" : "border border-danger/40 text-danger hover:bg-danger/5"
        }`}
      >
        {pending ? t.admin.saving : suspended ? t.admin.activate : t.admin.suspend}
      </button>
      {error && <p role="alert" className="mt-1 text-xs text-danger">{error}</p>}
    </div>
  );
}

export function AdminDonationActions({
  donationId,
  status,
  hasActiveReservation,
}: {
  donationId: number;
  status: string;
  hasActiveReservation: boolean;
}) {
  const { t } = useI18n();
  const { pending, error, run } = useAdminRequest();
  const canDelete = !hasActiveReservation && status !== "reserved";

  return (
    <div className="flex max-w-full flex-col items-start gap-1 sm:items-end">
      <div className="flex flex-wrap gap-2 sm:justify-end">
        {status !== "removed" && (
          <button
            type="button"
            disabled={pending !== null}
            onClick={() => {
              if (!window.confirm(t.admin.removeConfirm)) return;
              run("remove", `/api/admin/donations/${donationId}`, {
                method: "PATCH",
                body: JSON.stringify({ action: "remove" }),
              });
            }}
            className={`${buttonBase} border border-danger/40 text-danger hover:bg-danger/5`}
          >
            {pending === "remove" ? t.admin.saving : t.admin.remove}
          </button>
        )}
        {canDelete && (
          <button
            type="button"
            disabled={pending !== null}
            onClick={() => {
              if (!window.confirm(t.admin.deleteConfirm)) return;
              run("delete", `/api/admin/donations/${donationId}`, { method: "DELETE" });
            }}
            className={`${buttonBase} bg-danger text-white hover:brightness-110`}
          >
            {pending === "delete" ? t.admin.saving : t.admin.delete}
          </button>
        )}
      </div>
      {!canDelete && <p className="text-xs text-muted">{t.admin.deleteBlocked}</p>}
      {error && <p role="alert" className="text-xs text-danger">{error}</p>}
    </div>
  );
}
