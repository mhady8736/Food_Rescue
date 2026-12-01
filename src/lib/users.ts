// Profiles: the public profile anyone can see, and the logged-in user's own edits.
import { z } from "zod";
import { db } from "@/lib/db";
import { ApiError } from "@/lib/api";
import { publicUserSelect } from "@/lib/auth";
import { expireOldDonations } from "@/lib/donations";
import { hashPassword, verifyPassword } from "@/lib/password";

/**
 * What anyone may see about a user. Deliberately NO email, phone, address or location.
 * Suspended users have no public profile.
 */
export const publicProfileSelect = {
  id: true,
  name: true,
  role: true,
  ratingAverage: true,
  ratingCount: true,
  createdAt: true,
} as const;

export function getPublicProfile(id: number) {
  return db.user.findFirst({ where: { id, status: "active" }, select: publicProfileSelect });
}

/** A donor's donations that are available right now (for their public profile). */
export async function listAvailableDonationsOf(donorId: number) {
  await expireOldDonations();
  return db.donation.findMany({
    where: { donorId, status: "available" },
    orderBy: { expiryTime: "asc" },
    take: 50,
  });
}

// ---------- editing my own profile

const optionalText = (max: number, code: "phoneMax" | "addressMax") =>
  z
    .string()
    .trim()
    .max(max, { error: code })
    .nullable()
    .optional()
    // "" means "remove it".
    .transform((v) => (v === "" ? null : v));

const coordinate = (min: number, max: number, code: "latInvalid" | "lngInvalid") =>
  z.number({ error: code }).min(min, { error: code }).max(max, { error: code }).nullable().optional();

/** PATCH /api/profile. Email and role are not accepted here (they can't be changed). */
export const updateProfileSchema = z
  .object({
    name: z
      .string({ error: "nameRequired" })
      .trim()
      .min(2, { error: "nameMin" })
      .max(100, { error: "nameMax" })
      .optional(),
    phone: optionalText(30, "phoneMax"),
    address: optionalText(300, "addressMax"),
    lat: coordinate(-90, 90, "latInvalid"),
    lng: coordinate(-180, 180, "lngInvalid"),
  })
  .strict()
  // Location: both numbers, both null (remove), or neither (unchanged).
  .refine((d) => (d.lat === undefined) === (d.lng === undefined) && (d.lat === null) === (d.lng === null), {
    error: "latLngBoth",
    path: ["lat"],
  })
  .refine((d) => Object.keys(d).length > 0, { error: "emptyUpdate" });

export function updateProfile(userId: number, changes: z.infer<typeof updateProfileSchema>) {
  return db.user.update({ where: { id: userId }, data: changes, select: publicUserSelect });
}

/** POST /api/profile/password */
export const changePasswordSchema = z.object({
  currentPassword: z.string({ error: "currentPasswordRequired" }).min(1, { error: "currentPasswordRequired" }),
  newPassword: z
    .string({ error: "passwordRequired" })
    .min(8, { error: "passwordMin" })
    .max(200, { error: "passwordMax" }),
});

export async function changePassword(userId: number, input: z.infer<typeof changePasswordSchema>) {
  const account = await db.user.findUnique({ where: { id: userId }, select: { passwordHash: true } });
  if (!account) throw new ApiError(404, "userNotFound");

  if (!(await verifyPassword(input.currentPassword, account.passwordHash))) {
    throw new ApiError(400, "wrongPassword", undefined, { currentPassword: "wrongPassword" });
  }
  if (input.currentPassword === input.newPassword) {
    throw new ApiError(400, "samePassword", undefined, { newPassword: "samePassword" });
  }
  // A new password also ends every other login: the session version goes up.
  const { sessionVersion } = await db.user.update({
    where: { id: userId },
    data: { passwordHash: await hashPassword(input.newPassword), sessionVersion: { increment: 1 } },
    select: { sessionVersion: true },
  });
  return sessionVersion;
}
