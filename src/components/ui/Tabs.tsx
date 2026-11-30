// Link tabs (each tab is its own URL, so it can be shared and works without JavaScript).
import Link from "next/link";

export function Tabs({
  label,
  tabs,
}: {
  label: string;
  tabs: { href: string; label: string; active: boolean; count?: React.ReactNode }[];
}) {
  return (
    <nav aria-label={label} className="mt-6 inline-flex rounded-xl border border-line bg-white p-1 shadow-sm">
      {tabs.map((tab) => (
        <Link
          key={tab.href}
          href={tab.href}
          aria-current={tab.active ? "page" : undefined}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
            tab.active ? "bg-primary text-cream shadow-sm" : "text-muted hover:bg-surface hover:text-primary"
          }`}
        >
          {tab.label}
          {tab.count !== undefined && (
            <span
              className={`rounded-full px-2 py-0.5 text-xs ${tab.active ? "bg-cream/15 text-cream" : "bg-surface text-muted"}`}
            >
              {tab.count}
            </span>
          )}
        </Link>
      ))}
    </nav>
  );
}
