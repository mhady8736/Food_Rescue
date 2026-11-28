// Picks the page language from the "lang" cookie (default English) and serves
// the matching /en/... or /ar/... route internally. The address bar never changes:
// visitors always see /donations, never /ar/donations.
import { type NextRequest, NextResponse } from "next/server";
import { DEFAULT_LOCALE, LOCALE_COOKIE, isLocale } from "@/i18n/config";

export function proxy(request: NextRequest) {
  const cookie = request.cookies.get(LOCALE_COOKIE)?.value;
  const locale = isLocale(cookie) ? cookie : DEFAULT_LOCALE;

  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${url.pathname === "/" ? "" : url.pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  // Pages only: skip API routes, Next.js internals and files like favicon.ico.
  matcher: ["/((?!api/|_next/|.*\\..*).*)"],
};
