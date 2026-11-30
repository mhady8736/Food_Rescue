"use client";

// The notifications list. Clicking one marks it read and opens its link.
// After a change we fire "notifications:changed" so the navbar badge updates right away.
import {
  Bell,
  CalendarPlus,
  ChevronRight,
  CircleCheck,
  CircleX,
  MapPin,
  PackageCheck,
  ShieldAlert,
  Star,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/EmptyState";
import { card } from "@/components/ui/styles";
import { useState } from "react";
import { NOTIFICATIONS_CHANGED } from "@/components/notification-events";
import { useI18n } from "@/i18n/client";
import { plural } from "@/i18n/core";

export type NotificationItem = {
  id: number;
  type: string;
  message: string;
  link: string | null;
  isRead: boolean;
  timeLabel: string; // "5 min ago" (computed on the server, in the page language)
  fullTime: string; // full date and time
};

/** An icon and color per notification type. */
const KIND: Record<string, { icon: React.ComponentType<{ className?: string }>; tone: string }> = {
  donation_nearby: { icon: MapPin, tone: "bg-mint/70 text-primary" },
  reservation_created: { icon: CalendarPlus, tone: "bg-accent/30 text-accent-ink" },
  reservation_confirmed: { icon: CircleCheck, tone: "bg-mint/70 text-primary" },
  reservation_completed: { icon: PackageCheck, tone: "bg-forest text-mint" },
  reservation_cancelled: { icon: CircleX, tone: "bg-danger/10 text-danger" },
  review_received: { icon: Star, tone: "bg-accent/30 text-accent-ink" },
  donation_removed: { icon: ShieldAlert, tone: "bg-danger/10 text-danger" },
  reservation_removed: { icon: ShieldAlert, tone: "bg-danger/10 text-danger" },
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
      <EmptyState icon={Bell} title={t.notifications.emptyTitle} text={t.notifications.emptyText} />
    );
  }

  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-muted">{unread > 0 ? plural(locale, t.notifications.unread, unread) : t.notifications.allCaughtUp}</p>
        <button
          type="button"
          onClick={markAll}
          disabled={busy || unread === 0}
          className={button("secondary", "sm")}
        >
          <CircleCheck className="h-4 w-4" aria-hidden />
          {t.notifications.markAll}
        </button>
      </div>

      <ul className={`mt-3 divide-y divide-line overflow-hidden ${card}`}>
        {items.map((n) => {
          const read = isRead(n);
          const kind = KIND[n.type] ?? { icon: Bell, tone: "bg-surface text-muted" };
          return (
            <li key={n.id}>
              <button
                type="button"
                onClick={() => open(n)}
                className={`relative flex w-full items-start gap-3 px-4 py-4 text-start transition-colors hover:bg-cream sm:gap-4 sm:px-5 ${
                  read ? "" : "bg-mint/25"
                }`}
              >
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${kind.tone}`}>
                  <kind.icon className="h-5 w-5" aria-hidden />
                </span>
                {!read && (
                  <span
                    className="absolute start-12 top-3.5 h-2.5 w-2.5 rounded-full bg-accent ring-2 ring-white sm:start-13"
                    role="img"
                    aria-label={t.notifications.unreadDot}
                  />
                )}
                <span className="flex-1">
                  <span className={`block ${read ? "text-ink" : "font-semibold text-primary"}`}>
                    {n.message}
                  </span>
                  <span className="mt-1 block text-xs text-muted" title={n.fullTime}>
                    {n.timeLabel}
                  </span>
                </span>
                {n.link && <ChevronRight className="mt-2.5 h-4 w-4 shrink-0 text-muted rtl:-scale-x-100" aria-hidden />}
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}
