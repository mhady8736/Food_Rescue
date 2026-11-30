// /success?type=reservation&id=..  (after a receiver reserves)
// /success?type=donation&id=..     (after a donor publishes a donation)
// A short "done" screen with the next steps. Only the person it belongs to can open it.
import type { Metadata } from "next";
import { CircleCheck } from "lucide-react";
import Link from "next/link";
import { button } from "@/components/ui/button";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { fmt } from "@/i18n/core";
import { getI18n, pageTitle } from "@/i18n/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";

export async function generateMetadata(): Promise<Metadata> {
  return { title: await pageTitle("success") };
}

type SearchParams = PageProps<"/[lang]/success">["searchParams"];

export default function SuccessPage({ searchParams }: PageProps<"/[lang]/success">) {
  return (
    <main className="flex-1 bg-gradient-to-b from-mint/35 to-cream px-4 py-10 sm:px-6 sm:py-16">
      <div className="mx-auto w-full max-w-xl">
      <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-surface" />}>
        <Success searchParams={searchParams} />
      </Suspense>
      </div>
    </main>
  );
}

const primary = button("primary", "lg");
const secondary = button("secondary", "lg");

async function Success({ searchParams }: { searchParams: SearchParams }) {
  const query = await searchParams;
  await connection();
  const [{ t, f }, user] = await Promise.all([getI18n(), getCurrentUser()]);
  if (!user) redirect("/login");

  const type = query.type;
  const id = Number(Array.isArray(query.id) ? query.id[0] : query.id);
  if (!Number.isInteger(id) || id <= 0) notFound();

  if (type === "reservation") {
    const r = await db.reservation.findUnique({
      where: { id },
      include: { donation: { include: { donor: { select: { name: true } } } } },
    });
    if (!r || r.receiverId !== user.id) notFound();
    const d = r.donation;
    return (
      <Card
        title={t.success.reservationTitle}
        text={fmt(t.success.reservationText, {
          what: f.quantityOf(d.quantity, d.unit, d.foodType),
          name: d.donor.name,
        })}
        steps={t.success.reservationSteps.map((s) => fmt(s, { window: f.pickupWindow(d.pickupStart, d.pickupEnd) }))}
        extra={
          <p className="mt-4 text-sm text-muted">
            {t.success.pickupAddress}: <bdi className="font-medium text-ink">{d.address}</bdi>
          </p>
        }
      >
        <Link href="/reservations" className={primary}>{t.success.viewReservation}</Link>
        <Link href="/dashboard" className={secondary}>{t.success.backToDashboard}</Link>
      </Card>
    );
  }

  if (type === "donation") {
    const d = await db.donation.findUnique({ where: { id } });
    if (!d || d.donorId !== user.id) notFound();
    return (
      <Card
        title={t.success.donationTitle}
        text={fmt(t.success.donationText, { what: f.quantityOf(d.quantity, d.unit, d.foodType) })}
        steps={t.success.donationSteps}
      >
        <Link href={`/donations/${d.id}`} className={primary}>{t.success.viewDonation}</Link>
        <Link href="/dashboard" className={secondary}>{t.success.backToDashboard}</Link>
      </Card>
    );
  }

  notFound();
}

async function Card({
  title,
  text,
  steps,
  extra,
  children,
}: {
  title: string;
  text: string;
  steps: string[];
  extra?: React.ReactNode;
  children: React.ReactNode;
}) {
  const { t } = await getI18n();
  return (
    <div className="rounded-3xl border border-line bg-white p-6 text-center shadow-lift sm:p-10">
      <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-mint ring-8 ring-mint/40" aria-hidden>
        <CircleCheck className="h-10 w-10 text-forest" strokeWidth={2.2} />
      </span>
      <h1 className="mt-5 text-3xl font-bold text-primary">{title}</h1>
      <p className="mt-2 text-muted">{text}</p>

      <div className="mt-8 rounded-2xl border border-line bg-cream p-5 text-start">
        <h2 className="font-semibold text-primary">{t.success.stepsTitle}</h2>
        <ol className="mt-3 space-y-3">
          {steps.map((step, i) => (
            <li key={step} className="flex gap-3 text-sm">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-forest text-xs font-bold text-cream">
                {i + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
        {extra}
      </div>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">{children}</div>
    </div>
  );
}
