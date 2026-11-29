"use client";

// Bell icon with the unread count. Starts with the count from the server, then checks
// GET /api/notifications?countOnly=1 every 30 seconds (and right after marking as read).
import { Bell } from "lucide-react";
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
      className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg text-forest transition-colors hover:bg-forest/5"
    >
      <Bell className="h-5 w-5" aria-hidden />
      {count > 0 && (
        <span className="absolute -top-1 -end-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[11px] font-bold text-primary ring-2 ring-cream">
          {count > 9 ? "9+" : count}
        </span>
      )}
    </Link>
  );
}
