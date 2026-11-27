// Top bar shown on every page. The logo and "Browse food" are static; the right side
// depends on the login cookie, so it streams in behind <Suspense> (required with Cache Components).
import Link from "next/link";
import { Suspense } from "react";
import { NavUser } from "@/components/NavUser";

export function Navbar() {
  return (
    <header className="border-b border-ink/10 bg-cream">
      <nav className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
        <div className="flex items-center gap-1 sm:gap-6">
          <Link href="/" className="font-heading text-lg font-bold text-primary sm:text-xl">
            Food Rescue
          </Link>
          <Link
            href="/donations"
            className="rounded-lg px-2 py-2 text-sm font-medium text-forest hover:bg-surface sm:px-3"
          >
            Browse food
          </Link>
        </div>
        <Suspense fallback={<div className="h-9 w-40" aria-hidden />}>
          <NavUser />
        </Suspense>
      </nav>
    </header>
  );
}
