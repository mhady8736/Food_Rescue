// Reservations: reserving, the confirm / complete / cancel steps, and "my reservations".
// Every change runs in a transaction with a conditional update, so two people acting at
// the same moment can't both win (e.g. two receivers reserving the same donation).
import { db } from "@/lib/db";
import { ApiError } from "@/lib/api";
import { foodTypeLabel } from "@/lib/donation-rules";
import { expireOldDonations } from "@/lib/donations";
import { notify } from "@/lib/notifications";
import type { ReservationStatus } from "@/generated/prisma/enums";

type Actor = { id: number; role: string; name: string };

export const RESERVATION_ACTIONS = ["confirm", "complete", "cancel"] as const;
export type ReservationAction = (typeof RESERVATION_ACTIONS)[number];

export const ACTIVE_STATUSES = ["pending", "confirmed"] as const;
export const PAST_STATUSES = ["completed", "cancelled"] as const;

const describe = (d: { quantity: number; unit: string; foodType: string }) =>
  `${d.quantity} ${d.unit} of ${foodTypeLabel(d.foodType).toLowerCase()}`;

/** A receiver reserves a donation. Only one reservation can ever win. */
export async function reserveDonation(receiver: Actor, donationId: number) {
  await expireOldDonations();
  const now = new Date();

  return db.$transaction(async (tx) => {
    // The conditional update is the "lock": it only succeeds while the donation is
    // still available and not expired. A second receiver gets count = 0.
    const { count } = await tx.donation.updateMany({
      where: { id: donationId, status: "available", expiryTime: { gt: now } },
      data: { status: "reserved" },
    });

    if (count === 0) {
      const donation = await tx.donation.findUnique({
        where: { id: donationId },
        select: { status: true, expiryTime: true },
      });
      if (!donation) throw new ApiError(404, "Donation not found.");
      if (donation.status === "expired" || donation.expiryTime <= now) {
        throw new ApiError(409, "This donation has expired.");
      }
      throw new ApiError(409, `Sorry, this donation is already ${donation.status}.`);
    }

    const reservation = await tx.reservation.create({
      data: { donationId, receiverId: receiver.id, status: "pending" },
      include: { donation: true },
    });

    await notify(
      {
        userId: reservation.donation.donorId,
        type: "reservation_created",
        message: `${receiver.name} reserved your ${describe(reservation.donation)}. Please confirm it.`,
        link: "/reservations",
      },
      tx,
    );

    return reservation;
  });
}

/** Rules for each action: who may do it, from which status, and the new status. */
const RULES = {
  confirm: { who: ["donor"], from: ["pending"], to: "confirmed" },
  complete: { who: ["donor"], from: ["confirmed"], to: "completed" },
  cancel: { who: ["donor", "receiver"], from: ["pending", "confirmed"], to: "cancelled" },
} as const;

/** Confirm / complete / cancel a reservation, with all the permission and status checks. */
export async function changeReservation(user: Actor, reservationId: number, action: ReservationAction) {
  const rule = RULES[action];

  return db.$transaction(async (tx) => {
    const reservation = await tx.reservation.findUnique({
      where: { id: reservationId },
      include: {
        donation: true,
        receiver: { select: { id: true, name: true } },
      },
    });
    if (!reservation) throw new ApiError(404, "Reservation not found.");

    const isDonor = reservation.donation.donorId === user.id;
    const isReceiver = reservation.receiverId === user.id;
    if (!isDonor && !isReceiver) {
      throw new ApiError(403, "This reservation isn't yours.");
    }

    const side = isDonor ? "donor" : "receiver";
    if (!(rule.who as readonly string[]).includes(side)) {
      throw new ApiError(403, `Only the donor can ${action === "complete" ? "mark it as picked up" : action} a reservation.`);
    }
    if (!(rule.from as readonly string[]).includes(reservation.status)) {
      throw new ApiError(
        400,
        `Can't ${action} a reservation that is ${reservation.status}. Allowed from: ${rule.from.join(" or ")}.`,
      );
    }

    // Conditional update: fails if someone else changed it a moment ago.
    const now = new Date();
    const { count } = await tx.reservation.updateMany({
      where: { id: reservationId, status: { in: [...rule.from] } },
      data: { status: rule.to, ...(action === "complete" ? { completedAt: now } : {}) },
    });
    if (count === 0) throw new ApiError(409, "This reservation was just changed. Refresh and try again.");

    // Keep the donation in step with the reservation.
    if (action === "complete") {
      await tx.donation.update({ where: { id: reservation.donationId }, data: { status: "completed" } });
    } else if (action === "cancel") {
      // Back to available (or straight to expired if its time already passed).
      await tx.donation.update({
        where: { id: reservation.donationId },
        data: { status: reservation.donation.expiryTime > now ? "available" : "expired" },
      });
    }

    // Tell the other side.
    const food = describe(reservation.donation);
    const otherUserId = isDonor ? reservation.receiverId : reservation.donation.donorId;
    const messages: Record<ReservationAction, string> = {
      confirm: `${user.name} confirmed your reservation for ${food}. You can now see their phone number.`,
      complete: `${user.name} marked ${food} as picked up. Thank you for rescuing food!`,
      cancel: `${user.name} cancelled the reservation for ${food}.`,
    };
    await notify(
      {
        userId: otherUserId,
        type: `reservation_${rule.to}`,
        message: messages[action],
        link: action === "confirm" ? "/reservations" : "/reservations?tab=past",
      },
      tx,
    );

    return tx.reservation.findUniqueOrThrow({ where: { id: reservationId }, include: { donation: true } });
  });
}

/** Phone numbers are shared only once the donor has confirmed. */
export function canSeePhone(status: string): boolean {
  return status === "confirmed" || status === "completed";
}

/**
 * A receiver's own reservations, or (for a donor) reservations on their donations.
 * `otherPerson` is the person on the other side; phone only when allowed.
 */
export async function listMyReservations(user: Actor, statuses?: readonly ReservationStatus[]) {
  if (user.role !== "donor" && user.role !== "receiver") {
    throw new ApiError(403, "Only donors and receivers have reservations.");
  }
  const isDonor = user.role === "donor";

  const rows = await db.reservation.findMany({
    where: {
      ...(isDonor ? { donation: { donorId: user.id } } : { receiverId: user.id }),
      ...(statuses ? { status: { in: [...statuses] } } : {}),
    },
    include: {
      donation: { include: { donor: { select: { id: true, name: true, phone: true } } } },
      receiver: { select: { id: true, name: true, phone: true } },
    },
    orderBy: { reservedAt: "desc" },
    take: 200,
  });

  return rows.map(({ receiver, donation: { donor, ...donation }, ...reservation }) => {
    const other = isDonor ? receiver : donor;
    const showPhone = canSeePhone(reservation.status);
    return {
      ...reservation,
      donation,
      myRole: user.role as "donor" | "receiver",
      otherPerson: {
        id: other.id,
        name: other.name,
        role: isDonor ? "receiver" : "donor",
        phone: showPhone ? other.phone : null,
        phoneVisible: showPhone,
      },
    };
  });
}

export type MyReservation = Awaited<ReturnType<typeof listMyReservations>>[number];

/** The active (pending/confirmed) reservation on a donation, with the receiver's name. */
export function getActiveReservation(donationId: number) {
  return db.reservation.findFirst({
    where: { donationId, status: { in: [...ACTIVE_STATUSES] } },
    include: { receiver: { select: { id: true, name: true, phone: true } } },
    orderBy: { reservedAt: "desc" },
  });
}

/** A receiver's most recent reservation on one donation (any status), or null. */
export function getMyLatestReservation(donationId: number, receiverId: number) {
  return db.reservation.findFirst({
    where: { donationId, receiverId },
    orderBy: { reservedAt: "desc" },
  });
}
