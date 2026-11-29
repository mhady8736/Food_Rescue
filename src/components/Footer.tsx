// Site-wide footer: brand + tagline, two link columns, language switch.
// Static (no cookies), so it is prerendered for each language.
import Link from "next/link";
import { LanguageToggle } from "@/components/LanguageToggle";
import { Container } from "@/components/ui/Container";
import { Logo } from "@/components/ui/Logo";
import { getI18n } from "@/i18n/server";

export async function Footer() {
  const { t } = await getI18n();
  const f = t.home.footer;

  const columns = [
    {
      title: f.explore,
      links: [
        { href: "/donations", label: t.nav.browseFood },
        { href: "/donations?view=map", label: f.mapView },
        { href: "/impact", label: t.nav.impact },
      ],
    },
    {
      title: f.getInvolved,
      links: [
        { href: "/register", label: f.donate },
        { href: "/register", label: f.findFood },
        { href: "/login", label: t.nav.logIn },
      ],
    },
  ];

  return (
    <footer className="mt-auto bg-primary text-cream">
      <Container className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr]">
        <div>
          <Link href="/" aria-label={t.common.brand} className="inline-block rounded-lg">
            <Logo name={t.common.brand} tone="light" />
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-cream/70">{t.home.footerTagline}</p>
          <LanguageToggle className="mt-5 -ms-2.5 text-mint hover:bg-cream/10" />
        </div>
        {columns.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h2 className="text-sm font-semibold text-mint">{col.title}</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {col.links.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-cream/75 transition-colors hover:text-cream">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </Container>
      <div className="border-t border-cream/10">
        <Container className="py-5 text-xs text-cream/55">{f.made}</Container>
      </div>
    </footer>
  );
}
