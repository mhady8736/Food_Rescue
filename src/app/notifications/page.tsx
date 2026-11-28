// /notifications: my latest 50 notifications, unread ones highlighted.
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { formatDateTime, timeAgo } from "@/lib/format";
import { NotificationList } from "./NotificationList";

export const metadata: Metadata = {
  title: "Notifications · Food Rescue",
};

export default function NotificationsPage() {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="text-3xl font-bold text-primary sm:text-4xl">Notifications</h1>
      <Suspense fallback={<div className="mt-8 h-64 animate-pulse rounded-2xl bg-surface" />}>
        <Content />
      </Suspense>
    </main>
  );
}

async function Content() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const rows = await db.notification.findMany({
    where: { userId: user.id },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: 50,
  });

  const now = new Date();
  const items = rows.map((n) => ({
    id: n.id,
    message: n.message,
    link: n.link,
    isRead: n.isRead,
    timeLabel: timeAgo(n.createdAt, now),
    fullTime: formatDateTime(n.createdAt),
  }));

  return <NotificationList items={items} />;
}
