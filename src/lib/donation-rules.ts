// Everything a donation is allowed to contain: the allowed food types / units and the
// zod rules. Values are stored in English; their labels live in the dictionaries.
// Error messages are error codes (keys of dictionary.errors), translated by the pages.
// No database code here, so the browser forms can import it too.
import { z } from "zod";

export const FOOD_TYPES = [
  "cooked_meals",
  "bakery",
  "fruits_vegetables",
  "dairy",
  "meat_poultry",
  "canned_goods",
  "dry_goods",
  "beverages",
  "other",
] as const;
export type FoodType = (typeof FOOD_TYPES)[number];

export const UNITS = ["meals", "portions", "kg", "pieces", "boxes", "bags", "liters"] as const;
export type Unit = (typeof UNITS)[number];

export const DONATION_STATUSES = ["available", "reserved", "completed", "expired"] as const;

/** Turn "" from a form into null, so optional fields can also be cleared. */
const blankToNull = (v: unknown) => (typeof v === "string" && v.trim() === "" ? null : v);

const dateTime = (code: string) => z.coerce.date({ error: code });

/** The fields of a donation, without the rules that compare fields to each other. */
export const donationFields = z.object({
  foodType: z.enum(FOOD_TYPES, { error: "foodTypeInvalid" }),
  description: z
    .string({ error: "descriptionRequired" })
    .trim()
    .min(3, { error: "descriptionMin" })
    .max(1000, { error: "descriptionMax" }),
  quantity: z
    .number({ error: "quantityNumber" })
    .gt(0, { error: "quantityPositive" })
    .max(100000, { error: "quantityMax" }),
  unit: z.enum(UNITS, { error: "unitInvalid" }),
  imageUrl: z.preprocess(
    blankToNull,
    z
      .url({ protocol: /^https?$/, error: "imageUrlInvalid" })
      .max(500, { error: "imageUrlMax" })
      .nullable()
      .optional(),
  ),
  expiryTime: dateTime("expiryInvalid"),
  pickupStart: dateTime("pickupStartInvalid"),
  pickupEnd: dateTime("pickupEndInvalid"),
  address: z
    .string({ error: "addressRequired" })
    .trim()
    .min(3, { error: "addressRequired" })
    .max(300, { error: "addressMax" }),
  lat: z.number({ error: "latInvalid" }).min(-90, { error: "latInvalid" }).max(90, { error: "latInvalid" }),
  lng: z.number({ error: "lngInvalid" }).min(-180, { error: "lngInvalid" }).max(180, { error: "lngInvalid" }),
  notes: z.preprocess(
    blankToNull,
    z.string().trim().max(500, { error: "notesMax" }).nullable().optional(),
  ),
});

type DonationTimes = { expiryTime: Date; pickupStart: Date; pickupEnd: Date };
type TimeErrorCode = "expiryFuture" | "pickupEndAfterStart" | "pickupBeforeExpiry";

/**
 * The time rules: expiry in the future, pickup start < pickup end <= expiry.
 * Returns field -> error code for every broken rule (empty object = all good).
 */
export function checkDonationTimes(
  d: DonationTimes,
  now = new Date(),
): Partial<Record<"expiryTime" | "pickupEnd", TimeErrorCode>> {
  const errors: Partial<Record<"expiryTime" | "pickupEnd", TimeErrorCode>> = {};
  if (d.expiryTime <= now) {
    errors.expiryTime = "expiryFuture";
  }
  if (d.pickupStart >= d.pickupEnd) {
    errors.pickupEnd = "pickupEndAfterStart";
  } else if (d.pickupEnd > d.expiryTime) {
    errors.pickupEnd = "pickupBeforeExpiry";
  }
  return errors;
}

/** Adds the time rules to a schema as zod issues on the right fields. */
function withTimeRules(data: DonationTimes, ctx: z.RefinementCtx) {
  for (const [field, code] of Object.entries(checkDonationTimes(data))) {
    ctx.addIssue({ code: "custom", path: [field], message: code });
  }
}

/** POST /api/donations body. */
export const createDonationSchema = donationFields.superRefine(withTimeRules);

/** PATCH /api/donations/[id] body: any subset of the fields (time rules are checked after merging). */
export const updateDonationSchema = donationFields
  .partial()
  .refine((d) => Object.keys(d).length > 0, { error: "emptyUpdate" });

/** GET /api/donations query string. */
export const listDonationsQuery = z
  .object({
    foodType: z.enum(FOOD_TYPES, { error: "foodTypeInvalid" }).optional(),
    q: z.string().trim().max(100, { error: "searchMax" }).optional(),
    lat: z.coerce.number({ error: "latInvalid" }).min(-90, { error: "latInvalid" }).max(90, { error: "latInvalid" }).optional(),
    lng: z.coerce.number({ error: "lngInvalid" }).min(-180, { error: "lngInvalid" }).max(180, { error: "lngInvalid" }).optional(),
    maxKm: z.coerce
      .number({ error: "maxKmInvalid" })
      .gt(0, { error: "maxKmInvalid" })
      .max(1000, { error: "maxKmInvalid" })
      .optional(),
    mine: z.literal("1", { error: "mineInvalid" }).optional(),
  })
  .refine((d) => (d.lat === undefined) === (d.lng === undefined), {
    error: "latLngBoth",
    path: ["lat"],
  })
  .refine((d) => d.maxKm === undefined || d.lat !== undefined, {
    error: "maxKmNeedsLocation",
    path: ["maxKm"],
  });

export type ListDonationsFilters = z.infer<typeof listDonationsQuery>;
