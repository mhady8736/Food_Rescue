// /users/[id]: public profile. Name, role, rating, reviews received and (donors) available
// donations. Never email, phone, address or location. Suspended users: 404.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { CalendarDays, MessageSquareQuote, ShoppingBasket } from "lucide-react";
import { DonationCard } from "@/components/DonationCard";
import { Container } from "@/components/ui/Container";
import { EmptyState } from "@/components/ui/EmptyState";
import { card, sectionTitle } from "@/components/ui/styles";
import { Stars } from "@/components/Stars";
import { fmt, plural } from "@/i18n/core";
import { getI18n, pageTitle } from "@/i18n/server";
import { listReviewsFor } from "@/lib/reviews";
import { getPublicProfile, listAvailableDonationsOf } from "@/lib/users";

export async function generateMetadata(): Promise<Metadata> {
  return { title: await pageTitle("userProfile") };
}

export default function UserPage({ params }: PageProps<"/[lang]/users/[id]">) {
  return (
    <main className="flex-1 pb-16">
      <Suspense fallback={<div className="h-96 animate-pulse bg-mint/20" />}>
        <Profile params={params} />
      </Suspense>
    </main>
  );
}

async function Profile({ params }: { params: PageProps<"/[lang]/users/[id]">["params"] }) {
  const { id } = await params;
  await connection();
  const userId = Number(id);
  if (!Number.isInteger(userId) || userId <= 0) notFound();

  const [{ t, f, locale }, user] = await Promise.all([getI18n(), getPublicProfile(userId)]);
  if (!user) notFound();

  const [reviews, donations] = await Promise.all([
    listReviewsFor(user.id),
    user.role === "donor" ? listAvailableDonationsOf(user.id) : Promise.resolve([]),
  ]);
  const now = new Date();
  const rating = f.number(Number(user.ratingAverage.toFixed(1)));
  // DonationCard expects the donor's public info on each donation.
  const donor = { id: user.id, name: user.name, ratingAverage: user.ratingAverage, ratingCount: user.ratingCount };

  return (
    <>
      <header className="border-b border-line bg-gradient-to-b from-mint/35 to-cream">
        <Container className="flex flex-wrap items-center gap-5 py-10">
        <span
          aria-hidden
          className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-forest font-heading text-3xl font-bold text-mint shadow-card"
        >
          {user.name.trim().charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0">
          <h1 dir="auto" className="text-3xl font-bold text-primary rtl:text-right ltr:text-left sm:text-4xl">
            {user.name}
          </h1>
          <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
            <span className="rounded-full bg-mint/70 px-2.5 py-1 text-xs font-semibold text-primary">{t.roles[user.role]}</span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="h-4 w-4" aria-hidden />
              {fmt(t.publicProfile.memberSince, { date: f.date(user.createdAt) })}
            </span>
          </p>
          <p className="mt-2 flex items-center gap-2 text-sm">
            <Stars value={user.ratingAverage} />
            <span className="font-medium">
              {user.ratingCount > 0
                ? plural(locale, t.donation.reviews, user.ratingCount, { rating })
                : t.donation.noReviews}
            </span>
          </p>
        </div>
        </Container>
      </header>

      <Container>

      {user.role === "donor" && (
        <section className="mt-10">
          <h2 className={sectionTitle}>{t.publicProfile.availableTitle}</h2>
          {donations.length === 0 ? (
            <EmptyState className="mt-4" icon={ShoppingBasket} title={t.publicProfile.noAvailable} />
          ) : (
            <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {donations.map((d) => (
                <DonationCard key={d.id} donation={{ ...d, donor, distanceKm: null }} now={now} />
              ))}
            </div>
          )}
        </section>
      )}

      <section className="mt-10">
        <h2 className={sectionTitle}>{t.publicProfile.reviewsTitle}</h2>
        {reviews.length === 0 ? (
          <EmptyState className="mt-4" icon={MessageSquareQuote} title={t.publicProfile.noReviews} />
        ) : (
          <ul className="mt-4 grid gap-3 md:grid-cols-2">
            {reviews.map((r) => (
              <li key={r.id} className={`${card} p-5`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="flex items-center gap-2">
                    <Stars value={r.rating} label={fmt(t.reviews.outOf5, { rating: r.rating })} />
                    <bdi className="text-sm font-semibold">{r.reviewer.name}</bdi>
                  </span>
                  <span className="text-xs text-muted">{f.timeAgo(r.createdAt, now)}</span>
                </div>
                {r.comment && (
                  <p dir="auto" className="mt-2 whitespace-pre-line rtl:text-right ltr:text-left text-sm">
                    {r.comment}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
      </Container>
    </>
  );
}
