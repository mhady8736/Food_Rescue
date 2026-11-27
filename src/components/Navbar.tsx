// Top bar shown on every page. The logo is static; the right side depends on
// the login cookie, so it streams in behind <Suspense> (required with Cache Components).
import Link from "next/link";
import { Suspense } from "react";
import { NavUser } from "@/components/NavUser";

export function Navbar() {
  return (
    <header className="border-b border-ink/10 bg-cream">
      <nav className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-6">
        <Link href="/" className="font-heading text-xl font-bold text-primary">
          Food Rescue
        </Link>
        <Suspense fallback={<div className="h-9 w-40" aria-hidden />}>
          <NavUser />
        </Suspense>
      </nav>
    </header>
  );
}
