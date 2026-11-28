// GET  /api/donations: public list of available donations (filters, distance).
//                       ?mine=1 lets a logged-in donor see all of their own donations.
// POST /api/donations: create a donation (donors only).
import { NextResponse, connection } from "next/server";
import { db } from "@/lib/db";
import { handle, parseBody, parseQuery } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { createDonationSchema, foodTypeLabel, listDonationsQuery } from "@/lib/donation-rules";
import { donorPublicSelect, listDonations } from "@/lib/donations";
import { notifyNearbyReceivers } from "@/lib/notifications";

export const GET = handle(async (request: Request) => {
  await connection(); // always run at request time (never cached at build)
  const filters = parseQuery(request, listDonationsQuery);

  const donorId = filters.mine ? (await requireUser("donor")).id : undefined;
  const donations = await listDonations(filters, donorId);
  return NextResponse.json({ donations });
});

export const POST = handle(async (request: Request) => {
  const donor = await requireUser("donor");
  const data = await parseBody(request, createDonationSchema);

  const donation = await db.donation.create({
    data: { ...data, donorId: donor.id, status: "available" },
    include: { donor: { select: donorPublicSelect } },
  });

  // Let receivers within 10 km know. A failure here must not undo the donation.
  let notifiedReceivers = 0;
  try {
    notifiedReceivers = await notifyNearbyReceivers({
      id: donation.id,
      lat: donation.lat,
      lng: donation.lng,
      quantity: donation.quantity,
      unit: donation.unit,
      foodLabel: foodTypeLabel(donation.foodType),
      donorName: donation.donor.name,
    });
  } catch (error) {
    console.error("Failed to notify nearby receivers", error);
  }

  return NextResponse.json({ donation, notifiedReceivers }, { status: 201 });
});
