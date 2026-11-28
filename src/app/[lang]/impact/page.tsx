// /impact: public. Only real numbers counted from the database (lib/impact.ts).
// Each chart has a title, axis labels, a short text summary, and a hidden data table
// for screen readers. A section with no data shows an empty state instead.
import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { fmt, plural } from "@/i18n/core";
import { getI18n, pageTitle } from "@/i18n/server";
import { getImpact } from "@/lib/impact";
import { FoodTypeChart, PickupsPerDayChart } from "./ImpactCharts";

export async function generateMetadata(): Promise<Metadata> {
  return { title: await pageTitle("impact") };
}

export default async function ImpactPage() {
  const { t } = await getI18n();
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="text-3xl font-bold text-primary sm:text-4xl">{t.impact.title}</h1>
      <p className="mt-2 max-w-2xl text-muted">{t.impact.subtitle}</p>
      <Suspense fallback={<div className="mt-8 h-96 animate-pulse rounded-2xl bg-surface" />}>
        <Impact />
      </Suspense>
    </main>
  );
}

const card = "rounded-2xl border border-ink/10 bg-white p-5 sm:p-6";
const empty = "mt-4 rounded-xl border border-dashed border-ink/15 px-6 py-10 text-center text-muted";

async function Impact() {
  await connection(); // counted fresh on every visit
  const [{ t, f, locale }, data] = await Promise.all([getI18n(), getImpact()]);

  const perDay = data.pickupsPerDay.map((d) => ({ ...d, label: f.day(d.date) }));
  const last30 = perDay.reduce((sum, d) => sum + d.count, 0);
  const busiest = perDay.reduce((best, d) => (d.count > best.count ? d : best), perDay[0]);
  const byFood = data.donationsByFoodType.map((d) => ({ ...d, label: f.food(d.foodType) }));
  const totalDonations = byFood.reduce((sum, d) => sum + d.count, 0);

  return (
    <>
      {/* Headline numbers */}
      <section className="mt-8">
        <dl className="grid grid-cols-3 gap-2 sm:gap-4">
          {[
            [t.impact.completedPickups, data.completedPickups],
            [t.impact.activeDonors, data.activeDonors],
            [t.impact.activeReceivers, data.activeReceivers],
          ].map(([label, value]) => (
            <div key={label} className="flex flex-col-reverse justify-end rounded-2xl bg-surface p-3 sm:p-5">
              <dt className="mt-1 text-xs text-muted sm:text-sm">{label}</dt>
              <dd className="font-heading text-3xl font-bold text-primary sm:text-4xl">{f.number(Number(value))}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-2 text-xs text-muted">{t.impact.activeNote}</p>
      </section>

      {/* Quantity rescued, one card per unit */}
      <section className={`mt-8 ${card}`} aria-labelledby="rescued-title">
        <h2 id="rescued-title" className="text-xl font-semibold text-primary">{t.impact.rescuedTitle}</h2>
        <p className="mt-1 text-sm text-muted">{t.impact.rescuedText}</p>
        {data.rescuedByUnit.length === 0 ? (
          <p className={empty}>{t.impact.rescuedEmpty}</p>
        ) : (
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {data.rescuedByUnit.map((r) => (
              <li key={r.unit} className="rounded-xl bg-mint/40 p-4">
                <p className="font-heading text-2xl font-bold text-primary">{f.quantity(r.quantity, r.unit)}</p>
                <p className="mt-1 text-xs text-muted">{plural(locale, t.impact.fromPickups, r.pickups)}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Pickups per day */}
      <figure className={`mt-8 ${card}`} aria-labelledby="per-day-title">
        <h2 id="per-day-title" className="text-xl font-semibold text-primary">{t.impact.perDayTitle}</h2>
        {last30 === 0 ? (
          <p className={empty}>{t.impact.perDayEmpty}</p>
        ) : (
          <>
            <div className="mt-4" aria-hidden>
              <PickupsPerDayChart data={perDay} />
            </div>
            <figcaption className="mt-2 text-sm text-muted">
              {plural(locale, t.impact.perDayTotal, last30)}{" "}
              {fmt(t.impact.perDayBusiest, { day: f.day(busiest.date, "long"), count: f.number(busiest.count) })}
            </figcaption>
            <table className="sr-only">
              <caption>{t.impact.perDayTitle}</caption>
              <thead>
                <tr><th scope="col">{t.impact.tableDay}</th><th scope="col">{t.impact.tableCount}</th></tr>
              </thead>
              <tbody>
                {perDay.map((d) => (
                  <tr key={d.date}><td>{f.day(d.date, "long")}</td><td>{f.number(d.count)}</td></tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </figure>

      {/* Donations by food type */}
      <figure className={`mt-8 ${card}`} aria-labelledby="by-food-title">
        <h2 id="by-food-title" className="text-xl font-semibold text-primary">{t.impact.byFoodTitle}</h2>
        {byFood.length === 0 ? (
          <p className={empty}>{t.impact.byFoodEmpty}</p>
        ) : (
          <>
            <div className="mt-4" aria-hidden>
              <FoodTypeChart data={byFood} />
            </div>
            <figcaption className="mt-2 text-sm text-muted">
              {plural(locale, t.impact.byFoodTotal, totalDonations)}{" "}
              {fmt(t.impact.byFoodTop, { food: byFood[0].label, count: f.number(byFood[0].count) })}
            </figcaption>
            <table className="sr-only">
              <caption>{t.impact.byFoodTitle}</caption>
              <thead>
                <tr><th scope="col">{t.impact.tableFood}</th><th scope="col">{t.impact.tableCount}</th></tr>
              </thead>
              <tbody>
                {byFood.map((d) => (
                  <tr key={d.foodType}><td>{d.label}</td><td>{f.number(d.count)}</td></tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </figure>
    </>
  );
}
