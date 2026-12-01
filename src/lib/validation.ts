// Rules for what the auth API accepts (checked with zod before touching the database).
// Enum values are stored as text in SQLite, so the allowed values live here in code.
// Error messages are error codes (keys of dictionary.errors), translated by the pages.
import { z } from "zod";

export const ROLES = ["donor", "receiver", "admin"] as const;
export type Role = (typeof ROLES)[number];

/** Roles a person can pick when signing up. Admins are never created from the public form. */
export const SIGNUP_ROLES = ["donor", "receiver"] as const;

const email = z
  .string({ error: "emailRequired" })
  .trim()
  .toLowerCase()
  .pipe(z.email({ error: "emailInvalid" }));

export const registerSchema = z.object({
  name: z
    .string({ error: "nameRequired" })
    .trim()
    .min(2, { error: "nameMin" })
    .max(100, { error: "nameMax" }),
  email,
  password: z
    .string({ error: "passwordRequired" })
    .min(8, { error: "passwordMin" })
    .max(200, { error: "passwordMax" }),
  role: z.enum(SIGNUP_ROLES, { error: "roleInvalid" }),
  phone: z.string().trim().max(30, { error: "phoneMax" }).optional(),
  address: z.string().trim().max(300, { error: "addressMax" }).optional(),
  lat: z.number({ error: "latInvalid" }).min(-90, { error: "latInvalid" }).max(90, { error: "latInvalid" }).optional(),
  lng: z.number({ error: "lngInvalid" }).min(-180, { error: "lngInvalid" }).max(180, { error: "lngInvalid" }).optional(),
});

export const loginSchema = z.object({
  email,
  password: z.string({ error: "passwordRequired" }).min(1, { error: "passwordRequired" }),
});


/** A 6-digit email code (spaces are ignored, so "123 456" works when pasted). */
const code = z
  .string({ error: "codeFormat" })
  .transform((s) => s.replace(/\s+/g, ""))
  .pipe(z.string().regex(/^\d{6}$/, { error: "codeFormat" }));

export const verifyEmailSchema = z.object({ code });

export const forgotPasswordSchema = z.object({ email });

export const resetPasswordSchema = z.object({
  email,
  code,
  newPassword: z
    .string({ error: "passwordRequired" })
    .min(8, { error: "passwordMin" })
    .max(200, { error: "passwordMax" }),
});
