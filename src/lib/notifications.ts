// Creating notifications (server only). Each one has a message, a type and a link
// to the page it's about. Pass `tx` to create it inside the same transaction as the change.
import { db } from "@/lib/db";
import { distanceKm } from "@/lib/geo";
import type { Prisma } from "@/generated/prisma/client";

export type NotificationType =
  | "donation_nearby"
  | "reservation_created"
  | "reservation_confirmed"
  | "reservation_completed"
  | "reservation_cancelled";

type Client = Prisma.TransactionClient;

export async function notify(
  input: { userId: number; type: NotificationType; message: string; link: string },
  client: Client = db,
) {
  return client.notification.create({ data: input });
}

export const NEARBY_KM = 10;

/** Tell every active receiver within 10 km (by their saved location) about a new donation. */
export async function notifyNearbyReceivers(donation: {
  id: number;
  lat: number;
  lng: number;
  quantity: number;
  unit: string;
  foodLabel: string;
  donorName: string;
}): Promise<number> {
  // Cheap box filter in SQL first (1° latitude ≈ 111 km), exact distance in code after.
  const dLat = NEARBY_KM / 111;
  const dLng = NEARBY_KM / (111 * Math.cos((donation.lat * Math.PI) / 180));

  const candidates = await db.user.findMany({
    where: {
      role: "receiver",
      status: "active",
      lat: { gte: donation.lat - dLat, lte: donation.lat + dLat },
      lng: { gte: donation.lng - dLng, lte: donation.lng + dLng },
    },
    select: { id: true, lat: true, lng: true },
  });

  const nearby = candidates
    .map((u) => ({ id: u.id, km: distanceKm(donation.lat, donation.lng, u.lat!, u.lng!) }))
    .filter((u) => u.km <= NEARBY_KM);

  if (nearby.length === 0) return 0;

  await db.notification.createMany({
    data: nearby.map((u) => ({
      userId: u.id,
      type: "donation_nearby",
      message: `New near you (${u.km.toFixed(1)} km): ${donation.quantity} ${donation.unit} of ${donation.foodLabel.toLowerCase()} from ${donation.donorName}.`,
      link: `/donations/${donation.id}`,
    })),
  });
  return nearby.length;
}
