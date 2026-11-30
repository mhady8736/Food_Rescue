// /donations: browse available food, as a list or on a map (?view=map). The header is static;
// the filters and the results depend on the URL, so each streams in behind its own <Suspense>.
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { List, Map as MapIcon, SearchX, ShoppingBasket } from "lucide-react";
import { DonationCard } from "@/components/DonationCard";
import { button } from "@/components/ui/button";
import { Container } from "@/components/ui/Container";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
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
    <main className="flex-1 pb-16">
      <PageHeader title={t.browse.title} subtitle={t.browse.subtitle}>
        <div className="mt-6">
          <Suspense fallback={<div className="h-32 animate-pulse rounded-2xl bg-white/70" />}>
            <DonationFilters />
          </Suspense>
        </div>
      </PageHeader>

      <Container>
        <Suspense fallback={<ResultsSkeleton />}>
          <Results searchParams={searchParams} />
        </Suspense>
      </Container>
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
      <p className="mt-8 rounded-xl border border-danger/20 bg-danger/5 px-4 py-3 text-danger">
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
      <EmptyState
        className="mt-8"
        icon={filtered ? SearchX : ShoppingBasket}
        title={filtered ? t.browse.emptyFilteredTitle : t.browse.emptyTitle}
        text={filtered ? t.browse.emptyFilteredText : t.browse.emptyText}
        action={
          filtered && (
            <Link href="/donations" className={button("primary", "md")}>
              {t.browse.clearFilters}
            </Link>
          )
        }
      />
    );
  }

  return (
    <>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-medium text-muted">{plural(locale, t.browse.count, donations.length)}</p>
        <ViewToggle query={query} showMap={showMap} labels={t.browse} />
      </div>
      {showMap && <ResultsMap donations={donations} query={parsed.data} now={now} />}
      {!showMap && (
        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
    `inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-semibold transition-colors ${
      active ? "bg-primary text-cream shadow-sm" : "text-muted hover:bg-surface hover:text-primary"
    }`;
  return (
    <nav aria-label={labels.viewLabel} className="inline-flex rounded-xl border border-line bg-white p-1 shadow-sm">
      <Link href={href(false)} aria-current={!showMap ? "page" : undefined} className={item(!showMap)}>
        <List className="h-4 w-4" aria-hidden />
        {labels.viewList}
      </Link>
      <Link href={href(true)} aria-current={showMap ? "page" : undefined} className={item(showMap)}>
        <MapIcon className="h-4 w-4" aria-hidden />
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
    <div className="mt-4 h-[28rem] overflow-hidden rounded-2xl border border-line shadow-card sm:h-[34rem]">
      <DonationsMapLazy markers={markers} user={user} />
    </div>
  );
}

function ResultsSkeleton() {
  return (
    <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-96 animate-pulse rounded-2xl bg-surface" />
      ))}
    </div>
  );
}
