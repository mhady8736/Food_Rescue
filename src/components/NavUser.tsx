// User part of the navbar: login links, or (logged in) Dashboard, Admin (admins), Add donation,
// Reservations, the notifications bell with its unread count, Profile and Log out.
import Link from "next/link";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { LogoutButton } from "@/components/LogoutButton";
import { NotificationBell } from "@/components/NotificationBell";
import { getI18n } from "@/i18n/server";

export async function NavUser() {
  const [{ t }, user] = await Promise.all([getI18n(), getCurrentUser()]);

  if (!user) {
    return (
      <div className="contents">
        <Link
          href="/login"
          className="whitespace-nowrap rounded-lg px-2 py-2 text-sm font-medium text-forest hover:bg-surface sm:px-4"
        >
          {t.nav.logIn}
        </Link>
        <Link
          href="/register"
          className="whitespace-nowrap rounded-lg bg-accent px-3 py-2 text-sm font-semibold text-primary hover:brightness-95 sm:px-4"
        >
          {t.nav.joinNow}
        </Link>
      </div>
    );
  }

  const unread = await db.notification.count({ where: { userId: user.id, isRead: false } });
  const hasReservations = user.role === "donor" || user.role === "receiver";

  return (
    // "contents": the links join the navbar row, so on phones they wrap together with the language switch.
    <div className="contents">
      <Link
        href="/dashboard"
        className="whitespace-nowrap rounded-lg px-2 py-2 text-sm font-medium text-forest hover:bg-surface sm:px-3"
      >
        {t.nav.dashboard}
      </Link>
      {user.role === "admin" && (
        <Link
          href="/admin"
          className="whitespace-nowrap rounded-lg px-2 py-2 text-sm font-medium text-forest hover:bg-surface sm:px-3"
        >
          {t.nav.admin}
        </Link>
      )}
      {user.role === "donor" && (
        <Link
          href="/donations/new"
          className="whitespace-nowrap rounded-lg bg-accent px-3 py-2 text-sm font-semibold text-primary hover:brightness-95 sm:px-4"
        >
          <span aria-hidden>+ </span>
          <span className="hidden sm:inline">{t.nav.addDonation}</span>
          <span className="sm:hidden">{t.nav.addShort}</span>
        </Link>
      )}
      {hasReservations && (
        <Link
          href="/reservations"
          className="whitespace-nowrap rounded-lg px-2 py-2 text-sm font-medium text-forest hover:bg-surface sm:px-3"
        >
          {t.nav.reservations}
        </Link>
      )}
      {/* key: when the server count changes (after router.refresh) the bell restarts from it */}
      <NotificationBell key={unread} initialCount={unread} />
      <Link
        href="/profile"
        title={user.name}
        className="whitespace-nowrap rounded-lg px-2 py-2 text-sm font-medium text-forest hover:bg-surface sm:px-3"
      >
        {t.nav.profile}
      </Link>
      <LogoutButton />
    </div>
  );
}
