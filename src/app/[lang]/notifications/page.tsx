// /notifications: my latest 50 notifications, unread ones highlighted.
// Each message is written in the visitor's language from its type + saved params.
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getI18n, pageTitle } from "@/i18n/server";
import { notificationText } from "@/i18n/notification-text";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { NotificationList } from "./NotificationList";

export async function generateMetadata(): Promise<Metadata> {
  return { title: await pageTitle("notifications") };
}

export default async function NotificationsPage() {
  const { t } = await getI18n();

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="text-3xl font-bold text-primary sm:text-4xl">{t.notifications.title}</h1>
      <Suspense fallback={<div className="mt-8 h-64 animate-pulse rounded-2xl bg-surface" />}>
        <Content />
      </Suspense>
    </main>
  );
}

async function Content() {
  const [{ t, f }, user] = await Promise.all([getI18n(), getCurrentUser()]);
  if (!user) redirect("/login");

  const rows = await db.notification.findMany({
    where: { userId: user.id },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: 50,
  });

  const now = new Date();
  const items = rows.map((n) => ({
    id: n.id,
    message: notificationText(t, f, n.type, n.params, n.message),
    link: n.link,
    isRead: n.isRead,
    timeLabel: f.timeAgo(n.createdAt, now),
    fullTime: f.dateTime(n.createdAt),
  }));

  return <NotificationList items={items} />;
}
