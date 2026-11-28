// Landing page "/". Almost everything is static text (prerendered per language).
// Two small parts are live, each behind <Suspense>:
//  - the hero's main button ("Join the movement", or "Go to dashboard" when logged in),
//  - the stats, counted from the database. If the database can't be read, they are hidden.
import Link from "next/link";
import { connection } from "next/server";
import { unstable_rethrow } from "next/navigation";
import { Suspense } from "react";
import { getI18n } from "@/i18n/server";
import { getCurrentUser } from "@/lib/auth";
import { getPlatformStats } from "@/lib/stats";

const heroButton = "rounded-lg px-6 py-3 text-center font-semibold";

export default async function Home() {
  const { t } = await getI18n();

  return (
    <>
      <main className="flex-1">
        {/* Hero */}
        <section className="bg-primary text-cream">
          <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
            <p className="text-sm font-medium uppercase tracking-widest text-accent">{t.home.heroEyebrow}</p>
            <h1 className="mt-4 max-w-3xl text-4xl font-bold leading-tight sm:text-6xl">{t.home.heroTitle}</h1>
            <p className="mt-6 max-w-2xl text-lg text-cream/80">{t.home.heroText}</p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Suspense fallback={<JoinButton label={t.home.joinCta} />}>
                <HeroMainButton />
              </Suspense>
              <Link href="/donations" className={`${heroButton} border border-cream/30 text-cream hover:bg-forest`}>
                {t.home.browseCta}
              </Link>
            </div>
          </div>
        </section>

        {/* Live stats (hidden if the database can't be read) */}
        <Suspense fallback={<StatsSkeleton />}>
          <LiveStats />
        </Suspense>

        {/* How it works */}
        <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="text-3xl font-bold text-primary">{t.home.howTitle}</h2>
          <ol className="mt-8 grid gap-6 md:grid-cols-3">
            {t.home.steps.map((step, i) => (
              <li key={step.title} className="rounded-2xl border border-ink/10 bg-white p-6">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-mint font-heading text-lg font-bold text-primary">
                  {i + 1}
                </span>
                <h3 className="mt-4 text-xl font-semibold text-primary">{step.title}</h3>
                <p className="mt-2 text-muted">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* For donors / for receivers */}
        <section className="mx-auto grid w-full max-w-6xl gap-6 px-4 pb-16 sm:px-6 md:grid-cols-2">
          <Audience title={t.home.donorsTitle} text={t.home.donorsText} points={t.home.donorsPoints} tone="forest" />
          <Audience
            title={t.home.receiversTitle}
            text={t.home.receiversText}
            points={t.home.receiversPoints}
            tone="surface"
          />
        </section>
      </main>

      <Footer />
    </>
  );
}

function JoinButton({ label }: { label: string }) {
  return (
    <Link href="/register" className={`${heroButton} bg-accent text-primary hover:brightness-95`}>
      {label}
    </Link>
  );
}

async function HeroMainButton() {
  const { t } = await getI18n();
  const user = await getCurrentUser().catch((error) => {
    unstable_rethrow(error);
    return null; // database problem: just show "Join the movement"
  });
  if (!user) return <JoinButton label={t.home.joinCta} />;
  return (
    <Link href="/dashboard" className={`${heroButton} bg-accent text-primary hover:brightness-95`}>
      {t.home.dashboardCta}
    </Link>
  );
}

async function LiveStats() {
  await connection(); // always count fresh numbers at request time
  const { t, f } = await getI18n();

  let stats;
  try {
    stats = await getPlatformStats();
  } catch (error) {
    unstable_rethrow(error);
    console.error("Landing stats: could not read the database", error);
    return null; // no fake numbers: hide the section
  }

  const items = [
    { label: t.home.stats.completedPickups, value: stats.completedPickups },
    { label: t.home.stats.donationsPosted, value: stats.donationsPosted },
    { label: t.home.stats.donors, value: stats.donors },
    { label: t.home.stats.receivers, value: stats.receivers },
  ];

  return (
    <section aria-labelledby="stats-title" className="border-b border-ink/10 bg-surface">
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="stats-title" className="text-sm font-semibold uppercase tracking-widest text-muted">
            {t.home.statsTitle}
          </h2>
          <Link href="/impact" className="text-sm font-medium text-forest hover:underline">
            {t.home.impactLink}
          </Link>
        </div>
        <dl className="mt-6 grid grid-cols-2 gap-6 md:grid-cols-4">
          {items.map((item) => (
            <div key={item.label} className="flex flex-col-reverse">
              <dt className="mt-1 text-sm text-muted">{item.label}</dt>
              <dd className="font-heading text-4xl font-bold text-primary">{f.number(item.value)}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function StatsSkeleton() {
  return (
    <div className="border-b border-ink/10 bg-surface" aria-hidden>
      <div className="mx-auto h-44 w-full max-w-6xl px-4 py-10 sm:px-6" />
    </div>
  );
}

function Audience({
  title,
  text,
  points,
  tone,
}: {
  title: string;
  text: string;
  points: string[];
  tone: "forest" | "surface";
}) {
  const dark = tone === "forest";
  return (
    <div className={`rounded-2xl p-8 ${dark ? "bg-forest text-cream" : "bg-surface text-ink"}`}>
      <h2 className={`text-2xl font-bold ${dark ? "text-cream" : "text-primary"}`}>{title}</h2>
      <p className={`mt-3 ${dark ? "text-cream/80" : "text-muted"}`}>{text}</p>
      <ul className="mt-6 space-y-3">
        {points.map((point) => (
          <li key={point} className="flex items-start gap-3">
            <span className={`mt-2 h-2 w-2 shrink-0 rounded-full ${dark ? "bg-mint" : "bg-forest"}`} aria-hidden />
            <span>{point}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

async function Footer() {
  const { t } = await getI18n();
  return (
    <footer className="border-t border-ink/10 bg-cream">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <p className="font-heading text-lg font-bold text-primary">{t.common.brand}</p>
          <p className="text-sm text-muted">{t.home.footerTagline}</p>
        </div>
        <nav aria-label={t.home.footerLinks} className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-forest">
          <Link href="/donations" className="hover:underline">{t.nav.browseFood}</Link>
          <Link href="/impact" className="hover:underline">{t.nav.impact}</Link>
          <Link href="/register" className="hover:underline">{t.nav.joinNow}</Link>
          <Link href="/login" className="hover:underline">{t.nav.logIn}</Link>
        </nav>
      </div>
    </footer>
  );
}
