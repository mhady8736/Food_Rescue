// Landing page "/". Almost everything is static text (prerendered per language).
// Two small parts are live, each behind <Suspense>:
//  - the hero's main button ("Join the movement", or "Go to dashboard" when logged in),
//  - the stats, counted from the database. If the database can't be read, they are hidden.
// The hero artwork is decorative only (icons, no made-up listings or numbers).
import {
  ArrowRight,
  BellRing,
  CalendarCheck,
  Carrot,
  Check,
  CircleCheck,
  Croissant,
  CupSoda,
  HandHeart,
  Leaf,
  MapPinned,
  Milk,
  PackageCheck,
  Soup,
  Store,
  Users,
  Wheat,
} from "lucide-react";
import Link from "next/link";
import { connection } from "next/server";
import { unstable_rethrow } from "next/navigation";
import { Suspense } from "react";
import { button } from "@/components/ui/button";
import { Container } from "@/components/ui/Container";
import { getI18n } from "@/i18n/server";
import { getCurrentUser } from "@/lib/auth";
import { getPlatformStats } from "@/lib/stats";

/** Arrows point "forward": right in English, left in Arabic. */
const Forward = () => <ArrowRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden />;

export default async function Home() {
  const { t } = await getI18n();

  return (
    <main className="flex-1">
      {/* ---------- Hero */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(60rem_30rem_at_85%_-10%,rgba(198,240,218,0.75),transparent),radial-gradient(40rem_24rem_at_-10%_110%,rgba(253,172,106,0.22),transparent)]"
        />
        {/* fade the colored background into the page so there is no hard edge */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-cream" />
        <Container className="relative grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:py-24">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-forest/15 bg-white/70 px-3 py-1 text-sm font-medium text-forest shadow-sm">
              <Leaf className="h-4 w-4 text-forest" aria-hidden />
              {t.home.heroEyebrow}
            </p>
            <h1 className="mt-6 text-4xl font-bold leading-[1.1] tracking-tight text-primary sm:text-5xl lg:text-6xl">
              {t.home.heroTitle}
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">{t.home.heroText}</p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Suspense fallback={<JoinButton label={t.home.joinCta} />}>
                <HeroMainButton />
              </Suspense>
              <Link href="/donations" className={button("secondary", "lg")}>
                {t.home.browseCta}
                <Forward />
              </Link>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
              {t.home.heroPoints.map((point) => (
                <li key={point} className="flex items-center gap-2">
                  <CircleCheck className="h-4 w-4 text-forest" aria-hidden />
                  {point}
                </li>
              ))}
            </ul>
          </div>
          <HeroArt />
        </Container>
      </section>

      {/* ---------- Live stats (hidden if the database can't be read) */}
      <Suspense fallback={<StatsSkeleton />}>
        <LiveStats />
      </Suspense>

      {/* ---------- How it works */}
      <section className="py-20 sm:py-24">
        <Container>
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-primary sm:text-4xl">{t.home.howTitle}</h2>
            <p className="mt-4 text-lg text-muted">{t.home.howText}</p>
          </div>
          <ol className="relative mt-14 grid gap-6 md:grid-cols-3">
            {/* the dashed line linking the three steps (large screens) */}
            <div aria-hidden className="absolute inset-x-[16%] top-8 hidden border-t-2 border-dashed border-forest/15 md:block" />
            {t.home.steps.map((step, i) => {
              const Icon = [Store, CalendarCheck, PackageCheck][i] ?? Check;
              return (
                <li key={step.title} className="relative rounded-2xl border border-line bg-white p-7 shadow-card">
                  <div className="flex items-center gap-3">
                    <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-mint text-primary">
                      <Icon className="h-7 w-7" aria-hidden />
                    </span>
                    <span className="font-heading text-sm font-semibold text-accent-ink">0{i + 1}</span>
                  </div>
                  <h3 className="mt-6 text-xl font-semibold text-primary">{step.title}</h3>
                  <p className="mt-2 leading-relaxed text-muted">{step.text}</p>
                </li>
              );
            })}
          </ol>
        </Container>
      </section>

      {/* ---------- For donors / for receivers */}
      <section className="pb-20 sm:pb-24">
        <Container className="grid gap-6 lg:grid-cols-2">
          <Audience
            tone="dark"
            icon={HandHeart}
            title={t.home.donorsTitle}
            text={t.home.donorsText}
            points={t.home.donorsPoints}
            cta={{ href: "/register", label: t.home.donorsCta }}
          />
          <Audience
            tone="light"
            icon={Users}
            title={t.home.receiversTitle}
            text={t.home.receiversText}
            points={t.home.receiversPoints}
            cta={{ href: "/donations?view=map", label: t.home.receiversCta }}
          />
        </Container>
      </section>

      {/* ---------- Closing call to action */}
      <section className="pb-20 sm:pb-24">
        <Container>
          <div className="relative overflow-hidden rounded-3xl bg-accent px-6 py-12 text-center sm:px-12 sm:py-16">
            <div aria-hidden className="pointer-events-none absolute -end-16 -top-16 h-64 w-64 rounded-full bg-white/20" />
            <div aria-hidden className="pointer-events-none absolute -bottom-20 -start-10 h-56 w-56 rounded-full bg-accent-strong/40" />
            <h2 className="relative text-3xl font-bold tracking-tight text-primary sm:text-4xl">{t.home.ctaTitle}</h2>
            <p className="relative mx-auto mt-4 max-w-xl text-lg text-primary/80">{t.home.ctaText}</p>
            <div className="relative mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link href="/donations/new" className={button("primary", "lg")}>
                {t.home.donorsCta}
                <Forward />
              </Link>
              <Link href="/impact" className={button("secondary", "lg", "border-transparent")}>
                {t.home.impactCta}
              </Link>
            </div>
          </div>
        </Container>
      </section>
    </main>
  );
}

function JoinButton({ label }: { label: string }) {
  return (
    <Link href="/register" className={button("accent", "lg")}>
      {label}
      <Forward />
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
    <Link href="/dashboard" className={button("accent", "lg")}>
      {t.home.dashboardCta}
      <Forward />
    </Link>
  );
}

/** Decorative: food-type icons on soft tiles around a central card. No data in here. */
function HeroArt() {
  const tiles = [
    { Icon: Croissant, bg: "bg-[#f3e6c8]", fg: "text-[#9a6a17]" },
    { Icon: Carrot, bg: "bg-[#dff0d5]", fg: "text-[#3f7a2a]" },
    { Icon: Soup, bg: "bg-[#f6e3cf]", fg: "text-[#a2521d]" },
    { Icon: Milk, bg: "bg-[#e4eef5]", fg: "text-[#3a6a8c]" },
    { Icon: Wheat, bg: "bg-[#efe9d6]", fg: "text-[#8a6d1f]" },
    { Icon: CupSoda, bg: "bg-[#dcefea]", fg: "text-[#2f7566]" },
  ];
  return (
    <div aria-hidden className="relative mx-auto w-full max-w-md lg:max-w-none">
      <div className="absolute -inset-3 rounded-[2.5rem] bg-forest/5 sm:-inset-6" />
      <div className="relative grid grid-cols-3 gap-4 rounded-[2rem] bg-primary p-6 shadow-lift sm:p-8">
        {tiles.map(({ Icon, bg, fg }, i) => (
          <div
            key={i}
            className={`flex aspect-square items-center justify-center rounded-2xl ${bg} ${i % 2 ? "translate-y-3" : ""}`}
          >
            <Icon className={`h-10 w-10 sm:h-12 sm:w-12 ${fg}`} strokeWidth={1.6} />
          </div>
        ))}
      </div>
      <div className="absolute -bottom-5 start-6 flex items-center gap-3 rounded-2xl border border-line bg-white px-4 py-3 shadow-lift">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-mint text-primary">
          <MapPinned className="h-5 w-5" />
        </span>
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent/30 text-accent-ink">
          <BellRing className="h-5 w-5" />
        </span>
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest text-mint">
          <Leaf className="h-5 w-5" />
        </span>
      </div>
    </div>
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
    { label: t.home.stats.completedPickups, value: stats.completedPickups, Icon: PackageCheck },
    { label: t.home.stats.donationsPosted, value: stats.donationsPosted, Icon: Store },
    { label: t.home.stats.donors, value: stats.donors, Icon: HandHeart },
    { label: t.home.stats.receivers, value: stats.receivers, Icon: Users },
  ];

  return (
    <section aria-labelledby="stats-title">
      <Container>
        <div className="rounded-3xl border border-line bg-white p-6 shadow-card sm:p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="stats-title" className="text-sm font-semibold uppercase tracking-wider text-muted">
              {t.home.statsTitle}
            </h2>
            <Link href="/impact" className="inline-flex items-center gap-1 text-sm font-semibold text-forest hover:underline">
              {t.home.impactCta}
              <Forward />
            </Link>
          </div>
          <dl className="mt-6 grid grid-cols-2 gap-6 md:grid-cols-4">
            {items.map(({ label, value, Icon }) => (
              <div key={label} className="flex items-center gap-4">
                <span className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-mint/60 text-primary sm:flex">
                  <Icon className="h-6 w-6" aria-hidden />
                </span>
                <div className="flex flex-col-reverse">
                  <dt className="text-sm text-muted">{label}</dt>
                  <dd className="font-heading text-3xl font-bold text-primary">{f.number(value)}</dd>
                </div>
              </div>
            ))}
          </dl>
        </div>
      </Container>
    </section>
  );
}

function StatsSkeleton() {
  return (
    <div aria-hidden>
      <Container>
        <div className="h-40 animate-pulse rounded-3xl bg-white/60" />
      </Container>
    </div>
  );
}

function Audience({
  tone,
  icon: Icon,
  title,
  text,
  points,
  cta,
}: {
  tone: "dark" | "light";
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  text: string;
  points: string[];
  cta: { href: string; label: string };
}) {
  const dark = tone === "dark";
  return (
    <div
      className={`flex flex-col rounded-3xl p-8 sm:p-10 ${
        dark ? "bg-forest text-cream" : "border border-line bg-mint/40 text-ink"
      }`}
    >
      <span
        className={`flex h-12 w-12 items-center justify-center rounded-2xl ${dark ? "bg-cream/10 text-mint" : "bg-white text-forest shadow-sm"}`}
      >
        <Icon className="h-6 w-6" aria-hidden />
      </span>
      <h2 className={`mt-6 text-2xl font-bold ${dark ? "text-cream" : "text-primary"}`}>{title}</h2>
      <p className={`mt-3 leading-relaxed ${dark ? "text-cream/75" : "text-muted"}`}>{text}</p>
      <ul className="mt-6 space-y-3">
        {points.map((point) => (
          <li key={point} className="flex items-start gap-3">
            <span
              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${dark ? "bg-mint text-primary" : "bg-forest text-cream"}`}
            >
              <Check className="h-3 w-3" strokeWidth={3} aria-hidden />
            </span>
            <span>{point}</span>
          </li>
        ))}
      </ul>
      <div className="mt-8 pt-2">
        <Link href={cta.href} className={button(dark ? "accent" : "primary", "md")}>
          {cta.label}
          <Forward />
        </Link>
      </div>
    </div>
  );
}
