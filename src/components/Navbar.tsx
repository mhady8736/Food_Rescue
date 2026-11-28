// Top bar shown on every page. The logo, "Browse food", "Impact" and the language switch are static;
// the user part depends on the login cookie, so it streams in behind <Suspense>.
import Link from "next/link";
import { Suspense } from "react";
import { LanguageToggle } from "@/components/LanguageToggle";
import { NavUser } from "@/components/NavUser";
import { getI18n } from "@/i18n/server";

export async function Navbar() {
  const { t } = await getI18n();

  return (
    <header className="border-b border-ink/10 bg-cream">
      {/* flex-wrap: on narrow phones the user part drops to a second row instead of overflowing */}
      <nav
        aria-label={t.nav.mainMenu}
        className="mx-auto flex min-h-16 w-full max-w-6xl flex-wrap items-center justify-between gap-x-2 gap-y-1 px-4 py-2 sm:px-6"
      >
        <div className="flex items-center gap-1 sm:gap-6">
          <Link href="/" className="font-heading text-lg font-bold text-primary sm:text-xl">
            {t.common.brand}
          </Link>
          <Link
            href="/donations"
            className="rounded-lg px-2 py-2 text-sm font-medium text-forest hover:bg-surface sm:px-3"
          >
            {t.nav.browseFood}
          </Link>
          <Link
            href="/impact"
            className="rounded-lg px-2 py-2 text-sm font-medium text-forest hover:bg-surface sm:px-3"
          >
            {t.nav.impact}
          </Link>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-1 sm:gap-2">
          <Suspense fallback={<div className="h-9 w-40" aria-hidden />}>
            <NavUser />
          </Suspense>
          <LanguageToggle />
        </div>
      </nav>
    </header>
  );
}
