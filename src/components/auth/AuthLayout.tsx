// Shared layout for /login and /register: a dark brand panel (large screens only) next to
// the form on a white card.
import { Check } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { LogoMark } from "@/components/ui/Logo";
import { getI18n } from "@/i18n/server";

export async function AuthLayout({
  title,
  subtitle,
  wide = false,
  children,
}: {
  title: string;
  subtitle: string;
  wide?: boolean;
  children: React.ReactNode;
}) {
  const { t } = await getI18n();
  return (
    <main className="flex-1 bg-gradient-to-b from-mint/30 to-cream py-10 sm:py-16">
      <Container className={`grid gap-8 ${wide ? "max-w-6xl lg:grid-cols-[0.85fr_1.15fr]" : "max-w-5xl lg:grid-cols-2"}`}>
        <aside className="relative hidden overflow-hidden rounded-3xl bg-primary p-10 text-cream lg:flex lg:flex-col">
          <div aria-hidden className="pointer-events-none absolute -end-24 -top-24 h-72 w-72 rounded-full bg-forest" />
          <div aria-hidden className="pointer-events-none absolute -bottom-28 -start-16 h-72 w-72 rounded-full bg-forest/60" />
          <LogoMark className="relative h-12 w-12" tile="#1a4331" />
          <h2 className="relative mt-10 text-4xl font-bold leading-tight tracking-tight">{t.register.heroTitle}</h2>
          <p className="relative mt-4 max-w-md text-cream/75">{t.register.heroText}</p>
          <ul className="relative mt-auto space-y-3 pt-10">
            {t.register.points.map((point) => (
              <li key={point} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-mint text-primary">
                  <Check className="h-3 w-3" strokeWidth={3} aria-hidden />
                </span>
                <span className="text-cream/90">{point}</span>
              </li>
            ))}
          </ul>
        </aside>

        <section className="rounded-3xl border border-line bg-white p-6 shadow-card sm:p-10">
          <h1 className="text-3xl font-bold tracking-tight text-primary">{title}</h1>
          <p className="mt-2 mb-8 text-muted">{subtitle}</p>
          {children}
        </section>
      </Container>
    </main>
  );
}
