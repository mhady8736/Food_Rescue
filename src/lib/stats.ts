// Numbers for the landing page and the dashboards, all counted live from the database.
import { db } from "@/lib/db";
import { expireOldDonations, listDonations } from "@/lib/donations";
import { NEARBY_KM } from "@/lib/notifications";
import { ACTIVE_STATUSES, listMyReservations } from "@/lib/reservations";

type Actor = { id: number; role: string; name: string };

/** Landing page: totals for the whole site. */
export async function getPlatformStats() {
  const [completedPickups, donationsPosted, donors, receivers] = await Promise.all([
    db.reservation.count({ where: { status: "completed" } }),
    db.donation.count(),
    db.user.count({ where: { role: "donor", status: "active" } }),
    db.user.count({ where: { role: "receiver", status: "active" } }),
  ]);
  return { completedPickups, donationsPosted, donors, receivers };
}

/** Donor dashboard: my numbers, reservations waiting for me, and all my donations. */
export async function getDonorDashboard(donor: Actor) {
  await expireOldDonations();
  const [activeDonations, completedPickups, pending, donations] = await Promise.all([
    db.donation.count({ where: { donorId: donor.id, status: { in: ["available", "reserved"] } } }),
    db.reservation.count({ where: { status: "completed", donation: { donorId: donor.id } } }),
    listMyReservations(donor, ["pending"]),
    db.donation.findMany({ where: { donorId: donor.id }, orderBy: { createdAt: "desc" }, take: 200 }),
  ]);
  return { activeDonations, completedPickups, waitingConfirm: pending.length, pending, donations };
}

/**
 * Receiver dashboard. `location` is the browser location, or the saved one, or null.
 * With a location: "near me" = available within NEARBY_KM, and the 6 nearest donations.
 * Without: all available donations, and the 6 that expire first (no distance).
 */
export async function getReceiverDashboard(
  receiver: Actor,
  location: { lat: number; lng: number } | null,
) {
  const [active, completedPickups, available] = await Promise.all([
    listMyReservations(receiver, ACTIVE_STATUSES),
    db.reservation.count({ where: { receiverId: receiver.id, status: "completed" } }),
    listDonations(location ?? {}), // also expires old donations first
  ]);
  const nearbyCount = location
    ? available.filter((d) => d.distanceKm !== null && d.distanceKm <= NEARBY_KM).length
    : available.length;
  return {
    activeReservations: active.length,
    completedPickups,
    nearbyCount,
    active,
    nearest: available.slice(0, 6),
  };
}
