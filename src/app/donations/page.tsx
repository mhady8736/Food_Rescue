// /donations: browse available food. The header is static; the filters and the
// results depend on the URL, so each streams in behind its own <Suspense>.
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { DonationCard } from "@/components/DonationCard";
import { listDonationsQuery } from "@/lib/donation-rules";
import { listDonations } from "@/lib/donations";
import { DonationFilters } from "./DonationFilters";

export const metadata: Metadata = {
  title: "Browse food · Food Rescue",
};

export default function DonationsPage({ searchParams }: PageProps<"/donations">) {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="text-3xl font-bold text-primary sm:text-4xl">Browse food</h1>
      <p className="mt-2 text-muted">Surplus food near you, ready to be picked up.</p>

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

async function Results({ searchParams }: { searchParams: PageProps<"/donations">["searchParams"] }) {
  const raw = await searchParams;
  await connection();

  // Same validation as GET /api/donations (one value per key, empty values ignored).
  const query: Record<string, string> = {};
  for (const [key, value] of Object.entries(raw)) {
    const v = Array.isArray(value) ? value[0] : value;
    if (v && v.trim() !== "" && key !== "mine") query[key] = v;
  }
  const parsed = listDonationsQuery.safeParse(query);
  if (!parsed.success) {
    return (
      <p className="mt-8 rounded-lg bg-danger/5 px-4 py-3 text-danger">
        {parsed.error.issues[0].message}{" "}
        <Link href="/donations" className="underline">Reset filters</Link>
      </p>
    );
  }

  const donations = await listDonations(parsed.data);
  const now = new Date();

  if (donations.length === 0) {
    const filtered = Object.keys(query).length > 0;
    return (
      <div className="mt-10 flex flex-col items-center rounded-2xl border border-dashed border-ink/15 px-6 py-16 text-center">
        <span className="text-5xl" aria-hidden>🥕</span>
        <h2 className="mt-4 text-xl font-semibold text-primary">
          {filtered ? "No food matches your filters" : "No food available right now"}
        </h2>
        <p className="mt-2 max-w-sm text-muted">
          {filtered
            ? "Try a different food type, a wider distance, or clear the search."
            : "Check back soon: new donations are posted every day."}
        </p>
        {filtered && (
          <Link
            href="/donations"
            className="mt-6 rounded-lg bg-primary px-5 py-2.5 font-semibold text-cream hover:bg-forest"
          >
            Clear filters
          </Link>
        )}
      </div>
    );
  }

  return (
    <>
      <p className="mt-6 text-sm text-muted">
        {donations.length} {donations.length === 1 ? "donation" : "donations"} available
      </p>
      <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {donations.map((donation) => (
          <DonationCard key={donation.id} donation={donation} now={now} />
        ))}
      </div>
    </>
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
