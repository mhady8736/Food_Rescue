"use client";

// Bell icon with the unread count. Starts with the count from the server, then checks
// GET /api/notifications?countOnly=1 every 30 seconds (and right after marking as read).
import Link from "next/link";
import { useEffect, useState } from "react";
import { NOTIFICATIONS_CHANGED } from "@/components/notification-events";
import { fmt } from "@/i18n/core";
import { useI18n } from "@/i18n/client";

const REFRESH_MS = 30_000;

export function NotificationBell({ initialCount }: { initialCount: number }) {
  const { t } = useI18n();
  const [count, setCount] = useState(initialCount);

  useEffect(() => {
    let stopped = false;

    async function refresh() {
      if (document.visibilityState === "hidden") return; // don't poll in background tabs
      try {
        const res = await fetch("/api/notifications?countOnly=1", { cache: "no-store" });
        if (res.status === 401 || res.status === 403) {
          stopped = true; // logged out or suspended: stop asking
          return;
        }
        if (res.ok && !stopped) setCount((await res.json()).unreadCount);
      } catch {
        // offline: try again next time
      }
    }

    const timer = setInterval(() => !stopped && refresh(), REFRESH_MS);
    window.addEventListener(NOTIFICATIONS_CHANGED, refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      stopped = true;
      clearInterval(timer);
      window.removeEventListener(NOTIFICATIONS_CHANGED, refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  const label = count > 0 ? fmt(t.nav.notificationsUnread, { count }) : t.nav.notifications;

  return (
    <Link
      href="/notifications"
      aria-label={label}
      title={label}
      className="relative rounded-lg p-2 text-forest hover:bg-surface"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5" aria-hidden>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.4-1.4A2 2 0 0 1 18 14.2V11a6 6 0 1 0-12 0v3.2a2 2 0 0 1-.6 1.4L4 17h5m6 0v1a3 3 0 1 1-6 0v-1m6 0H9" />
      </svg>
      {count > 0 && (
        <span className="absolute -top-0.5 -end-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[11px] font-bold text-primary">
          {count > 9 ? "9+" : count}
        </span>
      )}
    </Link>
  );
}
