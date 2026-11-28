// Display helpers for dates and times. Times are always shown in Cairo time,
// so the server and every visitor see the same thing.
export const APP_TIME_ZONE = "Africa/Cairo";

const dayTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: APP_TIME_ZONE,
  weekday: "short",
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

const timeOnly = new Intl.DateTimeFormat("en-GB", {
  timeZone: APP_TIME_ZONE,
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

const dayKey = new Intl.DateTimeFormat("en-CA", { timeZone: APP_TIME_ZONE });

export function formatDateTime(date: Date): string {
  return dayTime.format(date);
}

/** "Thu 27 Nov, 6:00 pm – 9:00 pm" (or two full dates if it spans days). */
export function formatPickupWindow(start: Date, end: Date): string {
  const sameDay = dayKey.format(start) === dayKey.format(end);
  return sameDay
    ? `${dayTime.format(start)} – ${timeOnly.format(end)}`
    : `${dayTime.format(start)} – ${dayTime.format(end)}`;
}

/** "Expires in 5 hrs", "Expires in < 1 hr", "Expires in 3 days", or "Expired". */
export function expiresInLabel(expiry: Date, now: Date): string {
  const hours = (expiry.getTime() - now.getTime()) / 3_600_000;
  if (hours <= 0) return "Expired";
  if (hours < 1) return "Expires in < 1 hr";
  if (hours < 48) {
    const h = Math.floor(hours);
    return `Expires in ${h} ${h === 1 ? "hr" : "hrs"}`;
  }
  return `Expires in ${Math.floor(hours / 24)} days`;
}

/** "just now", "5 min ago", "3 hrs ago", "2 days ago", then the full date. */
export function timeAgo(date: Date, now: Date): string {
  const minutes = Math.floor((now.getTime() - date.getTime()) / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} ${hours === 1 ? "hr" : "hrs"} ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} ${days === 1 ? "day" : "days"} ago`;
  return formatDateTime(date);
}

/** True if the food expires within the next 6 hours (used to highlight it). */
export function expiresSoon(expiry: Date, now: Date): boolean {
  return expiry.getTime() - now.getTime() < 6 * 3_600_000;
}
