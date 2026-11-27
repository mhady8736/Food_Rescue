// /donations/new: donors only. Logged-out visitors are sent to /login;
// receivers/admins see a short explanation instead of the form.
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { DonationForm } from "@/components/DonationForm";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Add a donation · Food Rescue",
};

export default function NewDonationPage() {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="text-3xl font-bold text-primary sm:text-4xl">Add a donation</h1>
      <p className="mt-2 mb-8 text-muted">Tell receivers what you have and when they can pick it up.</p>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-surface" />}>
        <DonorOnly />
      </Suspense>
    </main>
  );
}

async function DonorOnly() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  if (user.role !== "donor") {
    return (
      <div className="rounded-2xl bg-surface p-6">
        <h2 className="text-xl font-semibold text-primary">Only donors can add donations</h2>
        <p className="mt-2 text-muted">
          You&apos;re logged in as a {user.role}. Browse the available food instead.
        </p>
        <Link
          href="/donations"
          className="mt-5 inline-block rounded-lg bg-primary px-5 py-2.5 font-semibold text-cream hover:bg-forest"
        >
          Browse food
        </Link>
      </div>
    );
  }

  return <DonationForm mode="create" />;
}
