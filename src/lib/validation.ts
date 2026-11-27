// Rules for what the API accepts (checked with zod before touching the database).
// Enum values are stored as text in SQLite, so the allowed values live here in code.
import { z } from "zod";

export const ROLES = ["donor", "receiver", "admin"] as const;
export type Role = (typeof ROLES)[number];

/** Roles a person can pick when signing up. Admins are never created from the public form. */
export const SIGNUP_ROLES = ["donor", "receiver"] as const;

const email = z
  .string({ error: "Email is required." })
  .trim()
  .toLowerCase()
  .pipe(z.email({ error: "Enter a valid email address." }));

export const registerSchema = z.object({
  name: z
    .string({ error: "Name is required." })
    .trim()
    .min(2, { error: "Name must be at least 2 characters." })
    .max(100, { error: "Name is too long." }),
  email,
  password: z
    .string({ error: "Password is required." })
    .min(8, { error: "Password must be at least 8 characters." })
    .max(200, { error: "Password is too long." }),
  role: z.enum(SIGNUP_ROLES, { error: 'Role must be "donor" or "receiver".' }),
  phone: z.string().trim().max(30, { error: "Phone is too long." }).optional(),
  address: z.string().trim().max(300, { error: "Address is too long." }).optional(),
  lat: z.number().min(-90).max(90).optional(),
  lng: z.number().min(-180).max(180).optional(),
});

export const loginSchema = z.object({
  email,
  password: z.string({ error: "Password is required." }).min(1, { error: "Password is required." }),
});
