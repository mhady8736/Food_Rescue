"use client";

// The right side of the navbar, and the whole mobile menu.
// - Large screens: (logged out) language, Log in, Join now;
//   (logged in) Dashboard, Add donation (donors), bell, account menu, language.
// - Small screens: bell + a menu button that opens a side panel (<dialog>) with every link.
import {
  CalendarCheck,
  ChartColumn,
  ChevronDown,
  LayoutDashboard,
  LogIn,
  LogOut,
  MapPinned,
  Menu,
  Plus,
  ShieldCheck,
  ShoppingBasket,
  User,
  UserPlus,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { LanguageToggle, switchLanguage } from "@/components/LanguageToggle";
import { useLogout } from "@/components/LogoutButton";
import { NotificationBell } from "@/components/NotificationBell";
import { isActive, NavLink, useCurrentPath } from "@/components/nav/NavLink";
import { button } from "@/components/ui/button";
import { Logo } from "@/components/ui/Logo";
import { useI18n } from "@/i18n/client";

export type NavUserInfo = { name: string; email: string; role: "donor" | "receiver" | "admin" } | null;

type Item = { href: string; label: string; icon: React.ComponentType<{ className?: string }> };

/** Every link this visitor can use, in menu order. */
function useMenuItems(user: NavUserInfo) {
  const { t } = useI18n();
  const items: Item[] = [
    { href: "/donations", label: t.nav.browseFood, icon: ShoppingBasket },
    { href: "/donations?view=map", label: t.home.footer.mapView, icon: MapPinned },
    { href: "/impact", label: t.nav.impact, icon: ChartColumn },
  ];
  const account: Item[] = [];
  if (user) {
    account.push({ href: "/dashboard", label: t.nav.dashboard, icon: LayoutDashboard });
    if (user.role !== "admin") account.push({ href: "/reservations", label: t.nav.reservations, icon: CalendarCheck });
    if (user.role === "admin") account.push({ href: "/admin", label: t.nav.admin, icon: ShieldCheck });
    account.push({ href: "/profile", label: t.nav.profile, icon: User });
  }
  return { items, account };
}

const initial = (name: string) => name.trim().charAt(0).toUpperCase() || "?";

export function NavActions({ user, unread }: { user: NavUserInfo; unread: number }) {
  const { t } = useI18n();

  return (
    <>
      {/* ---------- large screens */}
      <div className="hidden items-center gap-1.5 lg:flex">
        {user ? (
          <>
            <NavLink href="/dashboard">{t.nav.dashboard}</NavLink>
            {user.role === "donor" && (
              <Link href="/donations/new" className={button("accent", "sm", "ms-1")}>
                <Plus className="h-4 w-4" aria-hidden />
                {t.nav.addDonation}
              </Link>
            )}
            <NotificationBell key={unread} initialCount={unread} />
            <AccountMenu user={user} />
            <LanguageToggle />
          </>
        ) : (
          <>
            <LanguageToggle />
            <Link href="/login" className={button("ghost", "sm")}>{t.nav.logIn}</Link>
            <Link href="/register" className={button("accent", "sm")}>{t.nav.joinNow}</Link>
          </>
        )}
      </div>

      {/* ---------- small screens */}
      <div className="flex items-center gap-1 lg:hidden">
        {user && <NotificationBell key={unread} initialCount={unread} />}
        <MobileMenu user={user} />
      </div>
    </>
  );
}

/** Avatar button with a small panel: who is signed in, account links, log out. */
function AccountMenu({ user }: { user: NonNullable<NavUserInfo> }) {
  const { t } = useI18n();
  const { account } = useMenuItems(user);
  const { logout, pending } = useLogout();
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const ref = useRef<HTMLDivElement>(null);

  // Close on outside click and on Escape (focus goes back to the button).
  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        ref.current?.querySelector("button")?.focus();
      }
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={t.nav.accountMenu}
        onClick={() => setOpen((o) => !o)}
        className="flex h-9 items-center gap-1.5 rounded-full border border-line bg-white ps-1 pe-2 shadow-sm transition-colors hover:border-forest/30"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-forest text-xs font-bold text-mint" aria-hidden>
          {initial(user.name)}
        </span>
        <ChevronDown className={`h-4 w-4 text-muted transition-transform ${open ? "rotate-180" : ""}`} aria-hidden />
      </button>

      {open && (
        <div
          id={panelId}
          className="absolute end-0 top-full mt-2 w-64 overflow-hidden rounded-2xl border border-line bg-white shadow-lift"
        >
          <div className="border-b border-line px-4 py-3">
            <p className="text-xs text-muted">{t.nav.signedInAs}</p>
            <p className="truncate font-semibold text-primary"><bdi>{user.name}</bdi></p>
            <p className="truncate text-xs text-muted"><bdi dir="ltr">{user.email}</bdi></p>
          </div>
          <ul className="p-1.5">
            {account.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-ink hover:bg-surface"
                >
                  <item.icon className="h-4 w-4 text-forest" aria-hidden />
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="border-t border-line p-1.5">
            <button
              type="button"
              onClick={logout}
              disabled={pending}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-danger hover:bg-danger/5 disabled:opacity-60"
            >
              <LogOut className="h-4 w-4" aria-hidden />
              {pending ? t.nav.loggingOut : t.nav.logOut}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Phones and tablets: a menu button opening a side panel. A modal <dialog> gives focus
 * trapping, Escape to close and an inert page behind it for free. It slides in from the
 * end side (right in English, left in Arabic).
 */
function MobileMenu({ user }: { user: NavUserInfo }) {
  const { t, locale } = useI18n();
  const { items, account } = useMenuItems(user);
  const { logout, pending } = useLogout();
  const current = useCurrentPath();
  const dialogRef = useRef<HTMLDialogElement>(null);

  const open = () => dialogRef.current?.showModal();
  const close = () => dialogRef.current?.close();

  const row = (item: Item) => {
    const active = isActive(current, item.href) && !(item.href.includes("view=map") && current === "/donations");
    return (
      <li key={item.href}>
        <Link
          href={item.href}
          onClick={close}
          aria-current={active ? "page" : undefined}
          className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-medium ${
            active ? "bg-mint/50 text-primary" : "text-ink hover:bg-surface"
          }`}
        >
          <item.icon className="h-5 w-5 text-forest" aria-hidden />
          {item.label}
        </Link>
      </li>
    );
  };

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-label={t.nav.openMenu}
        aria-haspopup="dialog"
        className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-primary hover:bg-forest/5"
      >
        <Menu className="h-6 w-6" aria-hidden />
      </button>

      <dialog
        ref={dialogRef}
        aria-label={t.nav.mainMenu}
        // Click on the dimmed backdrop (outside the panel) closes it.
        onClick={(e) => e.target === dialogRef.current && close()}
        className="fixed inset-y-0 end-0 start-auto m-0 h-dvh max-h-none w-[22rem] max-w-[88vw] bg-cream p-0 shadow-lift backdrop:bg-primary/40 backdrop:backdrop-blur-[2px] open:flex open:flex-col"
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-4">
          <Link href="/" onClick={close} aria-label={t.common.brand}>
            <Logo name={t.common.brand} />
          </Link>
          <button
            type="button"
            onClick={close}
            autoFocus // the dialog focuses this first (not the logo link)
            aria-label={t.nav.closeMenu}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-primary hover:bg-forest/5"
          >
            <X className="h-6 w-6" aria-hidden />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4">
          {user ? (
            <div className="mb-4 flex items-center gap-3 rounded-2xl bg-white p-3 shadow-card">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-forest font-bold text-mint" aria-hidden>
                {initial(user.name)}
              </span>
              <div className="min-w-0">
                <p className="truncate font-semibold text-primary"><bdi>{user.name}</bdi></p>
                <p className="text-xs text-muted">{t.roles[user.role]}</p>
              </div>
            </div>
          ) : (
            <div className="mb-4 grid grid-cols-2 gap-2">
              <Link href="/login" onClick={close} className={button("secondary", "md")}>
                <LogIn className="h-4 w-4" aria-hidden />
                {t.nav.logIn}
              </Link>
              <Link href="/register" onClick={close} className={button("accent", "md")}>
                <UserPlus className="h-4 w-4" aria-hidden />
                {t.nav.joinNow}
              </Link>
            </div>
          )}

          {user?.role === "donor" && (
            <Link href="/donations/new" onClick={close} className={button("accent", "md", "mb-4 w-full")}>
              <Plus className="h-4 w-4" aria-hidden />
              {t.nav.addDonation}
            </Link>
          )}

          <ul className="space-y-0.5">{items.map(row)}</ul>
          {account.length > 0 && (
            <>
              <hr className="my-3 border-line" />
              <ul className="space-y-0.5">{account.map(row)}</ul>
            </>
          )}
        </div>

        <div className="flex shrink-0 items-center justify-between gap-2 border-t border-line px-4 py-3">
          <button
            type="button"
            onClick={() => switchLanguage(locale === "ar" ? "en" : "ar")}
            className={button("secondary", "sm")}
            aria-label={t.language.switchToName}
          >
            <span lang={locale === "ar" ? "en" : "ar"}>{t.language.switchTo}</span>
          </button>
          {user && (
            <button type="button" onClick={logout} disabled={pending} className={button("danger", "sm")}>
              <LogOut className="h-4 w-4" aria-hidden />
              {pending ? t.nav.loggingOut : t.nav.logOut}
            </button>
          )}
        </div>
      </dialog>
    </>
  );
}
