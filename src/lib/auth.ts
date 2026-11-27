// Who is logged in? These helpers read the session cookie and then load the
// user from the database on EVERY call, so a suspended user is blocked right away.
import { db } from "@/lib/db";
import { ApiError } from "@/lib/api";
import { readSession } from "@/lib/session";
import type { Role } from "@/lib/validation";

/** The user fields that are safe to send to the browser (no password hash). */
export const publicUserSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  status: true,
  phone: true,
  address: true,
  lat: true,
  lng: true,
  ratingAverage: true,
  ratingCount: true,
  createdAt: true,
} as const;

export type PublicUser = Awaited<ReturnType<typeof findPublicUser>>;

function findPublicUser(id: number) {
  return db.user.findUnique({ where: { id }, select: publicUserSelect });
}

/**
 * For API routes. Returns the logged-in user, or throws:
 *  401 if not logged in (or the user no longer exists),
 *  403 if suspended, or if `roles` are given and the user's role is not one of them.
 *
 * Usage: const user = await requireUser();            // any logged-in user
 *        const user = await requireUser("admin");     // admins only
 */
export async function requireUser(...roles: Role[]) {
  const userId = await readSession();
  if (!userId) throw new ApiError(401, "You need to log in.");

  const user = await findPublicUser(userId);
  if (!user) throw new ApiError(401, "You need to log in.");
  if (user.status === "suspended") throw new ApiError(403, "Your account is suspended.");
  if (roles.length > 0 && !roles.includes(user.role)) {
    throw new ApiError(403, "You don't have permission to do this.");
  }
  return user;
}

/** For pages/components: the logged-in active user, or null. Never throws for auth reasons. */
export async function getCurrentUser() {
  const userId = await readSession();
  if (!userId) return null;
  const user = await findPublicUser(userId);
  return user && user.status === "active" ? user : null;
}
