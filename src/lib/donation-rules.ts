// Everything a donation is allowed to contain: the food type / unit lists and the
// zod rules. No database code here, so the browser forms can import it too.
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

export const FOOD_TYPE_LABELS: Record<FoodType, string> = {
  cooked_meals: "Cooked meals",
  bakery: "Bakery & bread",
  fruits_vegetables: "Fruits & vegetables",
  dairy: "Dairy",
  meat_poultry: "Meat & poultry",
  canned_goods: "Canned goods",
  dry_goods: "Dry goods (rice, pasta…)",
  beverages: "Beverages",
  other: "Other",
};

export const UNITS = ["meals", "portions", "kg", "pieces", "boxes", "bags", "liters"] as const;
export type Unit = (typeof UNITS)[number];

export const DONATION_STATUSES = ["available", "reserved", "completed", "expired"] as const;

export function foodTypeLabel(value: string): string {
  return FOOD_TYPE_LABELS[value as FoodType] ?? value;
}

/** Turn "" from a form into null, so optional fields can also be cleared. */
const optionalText = (max: number, tooLong: string) =>
  z.preprocess(
    (v) => (typeof v === "string" && v.trim() === "" ? null : v),
    z.string().trim().max(max, { error: tooLong }).nullable().optional(),
  );

const dateTime = (label: string) =>
  z.coerce.date({ error: `${label} must be a valid date and time.` });

/** The fields of a donation, without the rules that compare fields to each other. */
export const donationFields = z.object({
  foodType: z.enum(FOOD_TYPES, { error: "Choose a food type from the list." }),
  description: z
    .string({ error: "Description is required." })
    .trim()
    .min(3, { error: "Description must be at least 3 characters." })
    .max(1000, { error: "Description is too long (max 1000 characters)." }),
  quantity: z
    .number({ error: "Quantity must be a number." })
    .gt(0, { error: "Quantity must be greater than 0." })
    .max(100000, { error: "Quantity is too large." }),
  unit: z.enum(UNITS, { error: "Choose a unit from the list." }),
  imageUrl: z.preprocess(
    (v) => (typeof v === "string" && v.trim() === "" ? null : v),
    z
      .url({ protocol: /^https?$/, error: "Image URL must start with http:// or https://" })
      .max(500, { error: "Image URL is too long." })
      .nullable()
      .optional(),
  ),
  expiryTime: dateTime("Expiry time"),
  pickupStart: dateTime("Pickup start"),
  pickupEnd: dateTime("Pickup end"),
  address: z
    .string({ error: "Address is required." })
    .trim()
    .min(3, { error: "Address is required." })
    .max(300, { error: "Address is too long." }),
  lat: z.number({ error: "Location (lat) is required." }).min(-90).max(90),
  lng: z.number({ error: "Location (lng) is required." }).min(-180).max(180),
  notes: optionalText(500, "Notes are too long (max 500 characters)."),
});

type DonationTimes = { expiryTime: Date; pickupStart: Date; pickupEnd: Date };

/**
 * The time rules: expiry in the future, pickup start < pickup end <= expiry.
 * Returns field -> message for every broken rule (empty object = all good).
 */
export function checkDonationTimes(d: DonationTimes, now = new Date()): Record<string, string> {
  const errors: Record<string, string> = {};
  if (d.expiryTime <= now) {
    errors.expiryTime = "Expiry time must be in the future.";
  }
  if (d.pickupStart >= d.pickupEnd) {
    errors.pickupEnd = "Pickup end must be after pickup start.";
  } else if (d.pickupEnd > d.expiryTime) {
    errors.pickupEnd = "Pickup must end before (or when) the food expires.";
  }
  return errors;
}

/** Adds the time rules to a schema as zod issues on the right fields. */
function withTimeRules(data: DonationTimes, ctx: z.RefinementCtx) {
  for (const [field, message] of Object.entries(checkDonationTimes(data))) {
    ctx.addIssue({ code: "custom", path: [field], message });
  }
}

/** POST /api/donations body. */
export const createDonationSchema = donationFields.superRefine(withTimeRules);

/** PATCH /api/donations/[id] body: any subset of the fields (time rules are checked after merging). */
export const updateDonationSchema = donationFields
  .partial()
  .refine((d) => Object.keys(d).length > 0, { error: "Send at least one field to update." });

/** GET /api/donations query string. */
export const listDonationsQuery = z
  .object({
    foodType: z.enum(FOOD_TYPES, { error: "Unknown food type." }).optional(),
    q: z.string().trim().max(100, { error: "Search text is too long." }).optional(),
    lat: z.coerce.number({ error: "lat must be a number." }).min(-90).max(90).optional(),
    lng: z.coerce.number({ error: "lng must be a number." }).min(-180).max(180).optional(),
    maxKm: z.coerce
      .number({ error: "maxKm must be a number." })
      .gt(0, { error: "maxKm must be greater than 0." })
      .max(1000)
      .optional(),
    mine: z.literal("1", { error: 'mine must be "1".' }).optional(),
  })
  .refine((d) => (d.lat === undefined) === (d.lng === undefined), {
    error: "Send both lat and lng, or neither.",
    path: ["lat"],
  })
  .refine((d) => d.maxKm === undefined || d.lat !== undefined, {
    error: "maxKm needs your location (lat and lng).",
    path: ["maxKm"],
  });

export type ListDonationsFilters = z.infer<typeof listDonationsQuery>;
