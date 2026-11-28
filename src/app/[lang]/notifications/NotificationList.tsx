"use client";

// The notifications list. Clicking one marks it read and opens its link.
// After a change we fire "notifications:changed" so the navbar badge updates right away.
import { useRouter } from "next/navigation";
import { useState } from "react";
import { NOTIFICATIONS_CHANGED } from "@/components/notification-events";
import { useI18n } from "@/i18n/client";
import { plural } from "@/i18n/core";

export type NotificationItem = {
  id: number;
  message: string;
  link: string | null;
  isRead: boolean;
  timeLabel: string; // "5 min ago" (computed on the server, in the page language)
  fullTime: string; // full date and time
};

async function markRead(body: { id: number } | { all: true }) {
  await fetch("/api/notifications", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  window.dispatchEvent(new Event(NOTIFICATIONS_CHANGED));
}

export function NotificationList({ items }: { items: NotificationItem[] }) {
  const router = useRouter();
  const { t, locale } = useI18n();
  const [readIds, setReadIds] = useState<Set<number>>(new Set());
  const [busy, setBusy] = useState(false);

  const isRead = (n: NotificationItem) => n.isRead || readIds.has(n.id);
  const unread = items.filter((n) => !isRead(n)).length;

  async function open(n: NotificationItem) {
    if (!isRead(n)) {
      setReadIds((s) => new Set(s).add(n.id));
      await markRead({ id: n.id });
    }
    if (n.link) router.push(n.link);
    else router.refresh();
  }

  async function markAll() {
    setBusy(true);
    setReadIds(new Set(items.map((n) => n.id)));
    await markRead({ all: true });
    setBusy(false);
    router.refresh();
  }

  if (items.length === 0) {
    return (
      <div className="mt-8 rounded-2xl border border-dashed border-ink/15 px-6 py-12 text-center">
        <span className="text-4xl" aria-hidden>🔔</span>
        <p className="mt-3 font-medium text-primary">{t.notifications.emptyTitle}</p>
        <p className="mt-1 text-sm text-muted">{t.notifications.emptyText}</p>
      </div>
    );
  }

  return (
    <>
      <div className="mt-6 flex items-center justify-between gap-3">
        <p className="text-sm text-muted">{unread > 0 ? plural(locale, t.notifications.unread, unread) : t.notifications.allCaughtUp}</p>
        <button
          type="button"
          onClick={markAll}
          disabled={busy || unread === 0}
          className="rounded-lg px-3 py-2 text-sm font-medium text-forest hover:bg-surface disabled:opacity-50"
        >
          {t.notifications.markAll}
        </button>
      </div>

      <ul className="mt-2 divide-y divide-ink/10 overflow-hidden rounded-2xl border border-ink/10 bg-white">
        {items.map((n) => {
          const read = isRead(n);
          return (
            <li key={n.id}>
              <button
                type="button"
                onClick={() => open(n)}
                className={`flex w-full items-start gap-3 px-4 py-4 text-start transition hover:bg-surface sm:px-5 ${
                  read ? "" : "bg-mint/30"
                }`}
              >
                <span
                  className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${read ? "bg-transparent" : "bg-accent"}`}
                  aria-label={read ? undefined : t.notifications.unreadDot}
                />
                <span className="flex-1">
                  <span className={`block ${read ? "text-ink" : "font-semibold text-primary"}`}>
                    {n.message}
                  </span>
                  <span className="mt-1 block text-xs text-muted" title={n.fullTime}>
                    {n.timeLabel}
                  </span>
                </span>
                {n.link && <span className="inline-block text-muted rtl:-scale-x-100" aria-hidden>›</span>}
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}
