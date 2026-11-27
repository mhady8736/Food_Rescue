// GET    /api/donations/[id]: public details (with donor name and rating).
// PATCH  /api/donations/[id]: owner only, only while "available".
// DELETE /api/donations/[id]: owner only, not while reserved.
import { NextResponse, connection } from "next/server";
import { db } from "@/lib/db";
import { ApiError, handle, parseBody, parseId } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { checkDonationTimes, updateDonationSchema } from "@/lib/donation-rules";
import { donorPublicSelect, getDonation, hasActiveReservation } from "@/lib/donations";

type Ctx = RouteContext<"/api/donations/[id]">;

/** Load the donation and make sure the logged-in user owns it. */
async function loadOwnDonation(ctx: Ctx) {
  const id = parseId((await ctx.params).id);
  const user = await requireUser();
  const donation = await getDonation(id);
  if (!donation) throw new ApiError(404, "Donation not found.");
  if (donation.donorId !== user.id) {
    throw new ApiError(403, "Only the donor who posted this donation can change it.");
  }
  return donation;
}

export const GET = handle(async (_request: Request, ctx: Ctx) => {
  await connection();
  const id = parseId((await ctx.params).id);
  const donation = await getDonation(id);
  if (!donation) throw new ApiError(404, "Donation not found.");
  return NextResponse.json({ donation });
});

export const PATCH = handle(async (request: Request, ctx: Ctx) => {
  const donation = await loadOwnDonation(ctx);
  if (donation.status !== "available") {
    throw new ApiError(409, `This donation is ${donation.status} and can no longer be edited.`);
  }

  const changes = await parseBody(request, updateDonationSchema);

  // Check the time rules on the result (old values + new values together).
  const merged = { ...donation, ...changes };
  const timeErrors = checkDonationTimes(merged);
  const firstField = Object.keys(timeErrors)[0];
  if (firstField) {
    throw new ApiError(400, `${firstField}: ${timeErrors[firstField]}`, timeErrors);
  }

  const updated = await db.donation.update({
    where: { id: donation.id },
    data: changes,
    include: { donor: { select: donorPublicSelect } },
  });
  return NextResponse.json({ donation: updated });
});

export const DELETE = handle(async (_request: Request, ctx: Ctx) => {
  const donation = await loadOwnDonation(ctx);
  if (donation.status === "reserved" || (await hasActiveReservation(donation.id))) {
    throw new ApiError(409, "This donation is reserved and can't be deleted.");
  }

  await db.donation.delete({ where: { id: donation.id } });
  return NextResponse.json({ ok: true });
});
