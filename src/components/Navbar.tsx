// Top bar on every page: sticky, slightly see-through. The logo and the public links are
// static; the account part depends on the login cookie, so it streams in behind <Suspense>.
// On small screens everything moves into the menu panel (NavActions → MobileMenu).
import Link from "next/link";
import { Suspense } from "react";
import { NavLink } from "@/components/nav/NavLink";
import { NavUser } from "@/components/NavUser";
import { Container } from "@/components/ui/Container";
import { Logo } from "@/components/ui/Logo";
import { getI18n } from "@/i18n/server";

export async function Navbar() {
  const { t } = await getI18n();
  const links = [
    { href: "/donations", label: t.nav.browseFood },
    { href: "/impact", label: t.nav.impact },
  ];

  return (
    // z-[1100]: above Leaflet maps (their panes and controls go up to 1000).
    <header className="sticky top-0 z-[1100] border-b border-line/80 bg-cream/85 backdrop-blur-md">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-3 focus:z-10 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-cream"
      >
        {t.nav.skipToContent}
      </a>
      <Container className="flex h-16 items-center gap-4 lg:gap-8">
        <Link href="/" aria-label={t.common.brand} className="shrink-0 rounded-lg">
          <Logo name={t.common.brand} />
        </Link>
        <nav aria-label={t.nav.mainMenu} className="hidden items-center gap-1 lg:flex">
          {/* The current-page highlight reads the URL (runtime data), so it streams in behind
              <Suspense>; until then the same links show without the highlight. */}
          <Suspense
            fallback={links.map((l) => (
              <Link key={l.href} href={l.href} className="rounded-lg px-3 py-2 text-sm font-medium text-muted hover:bg-forest/5 hover:text-primary">
                {l.label}
              </Link>
            ))}
          >
            {links.map((l) => (
              <NavLink key={l.href} href={l.href}>{l.label}</NavLink>
            ))}
          </Suspense>
        </nav>
        <div className="ms-auto flex items-center">
          <Suspense fallback={<div className="h-9 w-10 lg:w-56" aria-hidden />}>
            <NavUser />
          </Suspense>
        </div>
      </Container>
    </header>
  );
}
