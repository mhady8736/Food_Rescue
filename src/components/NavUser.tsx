// Right side of the navbar: login links, or (logged in) Add donation, Reservations,
// the notifications bell with its unread count, the user's name and Log out.
import Link from "next/link";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { LogoutButton } from "@/components/LogoutButton";
import { NotificationBell } from "@/components/NotificationBell";

export async function NavUser() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="flex items-center gap-1 sm:gap-3">
        <Link
          href="/login"
          className="rounded-lg px-2 py-2 text-sm font-medium text-forest hover:bg-surface sm:px-4"
        >
          Log in
        </Link>
        <Link
          href="/register"
          className="whitespace-nowrap rounded-lg bg-accent px-3 py-2 text-sm font-semibold text-primary hover:brightness-95 sm:px-4"
        >
          Join now
        </Link>
      </div>
    );
  }

  const unread = await db.notification.count({ where: { userId: user.id, isRead: false } });
  const hasReservations = user.role === "donor" || user.role === "receiver";

  return (
    <div className="flex items-center gap-1 sm:gap-2">
      {user.role === "donor" && (
        <Link
          href="/donations/new"
          className="whitespace-nowrap rounded-lg bg-accent px-3 py-2 text-sm font-semibold text-primary hover:brightness-95 sm:px-4"
        >
          <span aria-hidden>+ </span>
          <span className="hidden sm:inline">Add donation</span>
          <span className="sm:hidden">Add</span>
        </Link>
      )}
      {hasReservations && (
        <Link
          href="/reservations"
          className="rounded-lg px-2 py-2 text-sm font-medium text-forest hover:bg-surface sm:px-3"
        >
          Reservations
        </Link>
      )}
      {/* key: when the server count changes (after router.refresh) the bell restarts from it */}
      <NotificationBell key={unread} initialCount={unread} />
      <span className="hidden text-sm lg:inline">
        <span className="text-muted">Hi, </span>
        <span className="font-medium">{user.name}</span>
      </span>
      <LogoutButton />
    </div>
  );
}
