// /donations: browse available food, as a list or on a map (?view=map). The header is static;
// the filters and the results depend on the URL, so each streams in behind its own <Suspense>.
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { DonationCard } from "@/components/DonationCard";
import { DonationsMapLazy } from "@/components/map/MapLoaders";
import type { DonationMarker } from "@/components/map/DonationsMap";
import { plural, translateError } from "@/i18n/core";
import { expiresSoon } from "@/i18n/format";
import { getI18n, pageTitle } from "@/i18n/server";
import { listDonationsQuery } from "@/lib/donation-rules";
import { listDonations } from "@/lib/donations";
import { DonationFilters } from "./DonationFilters";

export async function generateMetadata(): Promise<Metadata> {
  return { title: await pageTitle("browse") };
}

export default async function DonationsPage({ searchParams }: PageProps<"/[lang]/donations">) {
  const { t } = await getI18n();

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="text-3xl font-bold text-primary sm:text-4xl">{t.browse.title}</h1>
      <p className="mt-2 text-muted">{t.browse.subtitle}</p>

      <div className="mt-6">
        <Suspense fallback={<div className="h-32 animate-pulse rounded-2xl bg-surface" />}>
          <DonationFilters />
        </Suspense>
      </div>

      <Suspense fallback={<ResultsSkeleton />}>
        <Results searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Results({
  searchParams,
}: {
  searchParams: PageProps<"/[lang]/donations">["searchParams"];
}) {
  const raw = await searchParams;
  await connection();
  const { t, locale } = await getI18n();

  // Same validation as GET /api/donations (one value per key, empty values ignored).
  const query: Record<string, string> = {};
  for (const [key, value] of Object.entries(raw)) {
    const v = Array.isArray(value) ? value[0] : value;
    if (v && v.trim() !== "" && key !== "mine" && key !== "view") query[key] = v;
  }
  const parsed = listDonationsQuery.safeParse(query);
  if (!parsed.success) {
    return (
      <p className="mt-8 rounded-lg bg-danger/5 px-4 py-3 text-danger">
        {translateError(t, parsed.error.issues[0].message)}{" "}
        <Link href="/donations" className="underline">{t.browse.resetFilters}</Link>
      </p>
    );
  }

  const donations = await listDonations(parsed.data);
  const now = new Date();
  const showMap = (Array.isArray(raw.view) ? raw.view[0] : raw.view) === "map";

  if (donations.length === 0) {
    const filtered = Object.keys(query).length > 0;
    return (
      <div className="mt-10 flex flex-col items-center rounded-2xl border border-dashed border-ink/15 px-6 py-16 text-center">
        <span className="text-5xl" aria-hidden>🥕</span>
        <h2 className="mt-4 text-xl font-semibold text-primary">
          {filtered ? t.browse.emptyFilteredTitle : t.browse.emptyTitle}
        </h2>
        <p className="mt-2 max-w-sm text-muted">
          {filtered ? t.browse.emptyFilteredText : t.browse.emptyText}
        </p>
        {filtered && (
          <Link
            href="/donations"
            className="mt-6 rounded-lg bg-primary px-5 py-2.5 font-semibold text-cream hover:bg-forest"
          >
            {t.browse.clearFilters}
          </Link>
        )}
      </div>
    );
  }

  return (
    <>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">{plural(locale, t.browse.count, donations.length)}</p>
        <ViewToggle query={query} showMap={showMap} labels={t.browse} />
      </div>
      {showMap && <ResultsMap donations={donations} query={parsed.data} now={now} />}
      {!showMap && (
        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {donations.map((donation) => (
            <DonationCard key={donation.id} donation={donation} now={now} />
          ))}
        </div>
      )}
    </>
  );
}

/** "List | Map" switch. Keeps every filter in the URL, only changes ?view. */
function ViewToggle({
  query,
  showMap,
  labels,
}: {
  query: Record<string, string>;
  showMap: boolean;
  labels: { viewLabel: string; viewList: string; viewMap: string };
}) {
  const href = (map: boolean) => {
    const params = new URLSearchParams(query);
    if (map) params.set("view", "map");
    const qs = params.toString();
    return qs ? `/donations?${qs}` : "/donations";
  };
  const item = (active: boolean) =>
    `px-4 py-1.5 text-sm font-semibold ${active ? "bg-primary text-cream" : "text-forest hover:bg-surface"}`;
  return (
    <nav aria-label={labels.viewLabel} className="inline-flex overflow-hidden rounded-lg border border-forest/30">
      <Link href={href(false)} aria-current={!showMap ? "page" : undefined} className={item(!showMap)}>
        {labels.viewList}
      </Link>
      <Link href={href(true)} aria-current={showMap ? "page" : undefined} className={item(showMap)}>
        {labels.viewMap}
      </Link>
    </nav>
  );
}

/** Map view: the same filtered donations as pins (texts prepared here, in the page language). */
async function ResultsMap({
  donations,
  query,
  now,
}: {
  donations: Awaited<ReturnType<typeof listDonations>>;
  query: { lat?: number; lng?: number };
  now: Date;
}) {
  const { f } = await getI18n();
  const markers: DonationMarker[] = donations.map((d) => ({
    id: d.id,
    lat: d.lat,
    lng: d.lng,
    food: f.food(d.foodType),
    quantity: f.quantity(d.quantity, d.unit),
    expires: f.expiresIn(d.expiryTime, now),
    soon: expiresSoon(d.expiryTime, now),
    foodType: d.foodType,
    imageFile: d.imageFile,
  }));
  const user = query.lat !== undefined && query.lng !== undefined ? { lat: query.lat, lng: query.lng } : null;
  return (
    <div className="mt-3 h-[26rem] overflow-hidden rounded-2xl border border-ink/10 sm:h-[32rem]">
      <DonationsMapLazy markers={markers} user={user} />
    </div>
  );
}

function ResultsSkeleton() {
  return (
    <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-80 animate-pulse rounded-2xl bg-surface" />
      ))}
    </div>
  );
}
