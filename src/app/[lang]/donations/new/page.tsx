// /donations/new: donors only. Logged-out visitors are sent to /login;
// receivers/admins see a short explanation instead of the form.
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { DonationForm } from "@/components/DonationForm";
import { fmt } from "@/i18n/core";
import { getI18n, pageTitle } from "@/i18n/server";
import { getCurrentUser } from "@/lib/auth";

export async function generateMetadata(): Promise<Metadata> {
  return { title: await pageTitle("newDonation") };
}

export default async function NewDonationPage() {
  const { t } = await getI18n();

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="text-3xl font-bold text-primary sm:text-4xl">{t.donationForm.newTitle}</h1>
      <p className="mt-2 mb-8 text-muted">{t.donationForm.newSubtitle}</p>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-surface" />}>
        <DonorOnly />
      </Suspense>
    </main>
  );
}

async function DonorOnly() {
  const [{ t }, user] = await Promise.all([getI18n(), getCurrentUser()]);
  if (!user) redirect("/login");

  if (user.role !== "donor") {
    return (
      <div className="rounded-2xl bg-surface p-6">
        <h2 className="text-xl font-semibold text-primary">{t.donationForm.onlyDonorsTitle}</h2>
        <p className="mt-2 text-muted">{fmt(t.donationForm.onlyDonorsText, { role: t.roles[user.role] })}</p>
        <Link
          href="/donations"
          className="mt-5 inline-block rounded-lg bg-primary px-5 py-2.5 font-semibold text-cream hover:bg-forest"
        >
          {t.donationForm.browse}
        </Link>
      </div>
    );
  }

  return <DonationForm mode="create" />;
}
