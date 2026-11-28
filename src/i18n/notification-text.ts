// Builds a notification's text in a given language from its type + saved params.
// The database also keeps an English copy in `message` (used if params are missing).
import { fmt } from "./core";
import type { Dictionary } from "./dictionaries/en";
import type { Formatter } from "./format";

export type NotificationParams = {
  name?: string; // the other person (or the donor, for "nearby"); none for admin actions
  qty: number;
  unit: string; // stored value, e.g. "meals"
  foodType: string; // stored value, e.g. "bakery"
  km?: number; // only for donation_nearby
  rating?: number; // only for review_received (1-5)
};

export function notificationText(
  t: Dictionary,
  f: Formatter,
  type: string,
  params: NotificationParams | string | null | undefined,
  fallback = "",
): string {
  const data: NotificationParams | null =
    typeof params === "string" ? safeParse(params) : (params ?? null);
  const template = t.notifications.messages[type as keyof Dictionary["notifications"]["messages"]];
  if (!data || !template) return fallback;

  return fmt(template, {
    name: data.name ?? "",
    what: f.quantityOf(data.qty, data.unit, data.foodType),
    km: data.km !== undefined ? f.number(data.km) : "",
    rating: data.rating !== undefined ? f.number(data.rating) : "",
  });
}

function safeParse(json: string): NotificationParams | null {
  try {
    return JSON.parse(json) as NotificationParams;
  } catch {
    return null;
  }
}
