"use client";

// A navbar link that highlights itself on the current page (aria-current="page").
import Link from "next/link";
import { usePathname } from "next/navigation";

/** The visible path, without the internal /en or /ar prefix added by proxy.ts. */
export function useCurrentPath() {
  const pathname = usePathname() ?? "/";
  return pathname.replace(/^\/(en|ar)(?=\/|$)/, "") || "/";
}

export function isActive(current: string, href: string) {
  const path = href.split("?")[0];
  return path === "/" ? current === "/" : current === path || current.startsWith(`${path}/`);
}

export function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  const active = isActive(useCurrentPath(), href);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`relative rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
        active ? "text-primary" : "text-muted hover:bg-forest/5 hover:text-primary"
      }`}
    >
      {children}
      {active && <span className="absolute inset-x-3 -bottom-[13px] h-0.5 rounded-full bg-accent" aria-hidden />}
    </Link>
  );
}
