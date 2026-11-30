// /donations/[id]/edit: the owner edits their donation while it's still available.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { DonationForm } from "@/components/DonationForm";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { fmt } from "@/i18n/core";
import { getI18n, pageTitle } from "@/i18n/server";
import { getCurrentUser } from "@/lib/auth";
import { getDonation } from "@/lib/donations";

export async function generateMetadata(): Promise<Metadata> {
  return { title: await pageTitle("editDonation") };
}

export default async function EditDonationPage({ params }: PageProps<"/[lang]/donations/[id]/edit">) {
  const { t } = await getI18n();

  return (
    <main className="flex-1 pb-16">
      <PageHeader title={t.donationForm.editTitle} />
      <Container className="max-w-3xl pt-8">
        <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-surface" />}>
          <OwnerOnly params={params} />
        </Suspense>
      </Container>
    </main>
  );
}

async function OwnerOnly({ params }: { params: PageProps<"/[lang]/donations/[id]/edit">["params"] }) {
  const { id } = await params;
  await connection();
  const { t, f } = await getI18n();

  const donationId = Number(id);
  if (!Number.isInteger(donationId) || donationId <= 0) notFound();

  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const donation = await getDonation(donationId);
  if (!donation) notFound();

  if (donation.donorId !== user.id || donation.status !== "available") {
    return (
      <div className="rounded-2xl border border-line bg-white p-6 shadow-card">
        <p className="text-muted">
          {donation.donorId !== user.id
            ? t.donationForm.onlyOwner
            : fmt(t.donationForm.notEditable, { status: f.status(donation.status) })}
        </p>
        <Link href={`/donations/${donation.id}`} className="mt-4 inline-block font-medium text-forest hover:underline">
          {t.donationForm.backToDonation}
        </Link>
      </div>
    );
  }

  return (
    <DonationForm
      mode="edit"
      donationId={donation.id}
      initial={{
        foodType: donation.foodType,
        description: donation.description,
        quantity: donation.quantity,
        unit: donation.unit,
        imageFile: donation.imageFile,
        expiryTime: donation.expiryTime.toISOString(),
        pickupStart: donation.pickupStart.toISOString(),
        pickupEnd: donation.pickupEnd.toISOString(),
        address: donation.address,
        lat: donation.lat,
        lng: donation.lng,
        notes: donation.notes,
      }}
    />
  );
}
