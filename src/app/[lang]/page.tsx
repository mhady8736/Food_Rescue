// Temporary home page: only here to check that colors and fonts work.
// Color names are design-token names (code), so they are not translated.
import { getI18n } from "@/i18n/server";

const colors = [
  { name: "primary", hex: "#012D1D", className: "bg-primary" },
  { name: "forest", hex: "#1A4331", className: "bg-forest" },
  { name: "accent", hex: "#FDAC6A", className: "bg-accent" },
  { name: "mint", hex: "#C6F0DA", className: "bg-mint" },
  { name: "cream", hex: "#F9FAF5", className: "bg-cream" },
  { name: "surface", hex: "#F3F4EF", className: "bg-surface" },
  { name: "danger", hex: "#93000A", className: "bg-danger" },
  { name: "ink", hex: "#1A1C19", className: "bg-ink" },
  { name: "muted", hex: "#5B6B61", className: "bg-muted" },
];

export default async function Home() {
  const { t } = await getI18n();

  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-16">
      <h1 className="text-5xl font-bold text-primary">{t.home.title}</h1>

      <section className="mt-10">
        <h2 className="text-2xl font-semibold text-forest">{t.home.sampleHeading}</h2>
        <p className="mt-3 leading-relaxed">{t.home.sampleParagraph}</p>
        <p className="mt-2 text-sm text-muted">{t.home.mutedLine}</p>
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-semibold text-forest">{t.home.colors}</h2>
        <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
          {colors.map((color) => (
            <li key={color.name} className="flex items-center gap-3 rounded-lg bg-surface p-3">
              <span className={`h-10 w-10 shrink-0 rounded-md border border-ink/10 ${color.className}`} />
              <span dir="ltr">
                <span className="block font-medium">{color.name}</span>
                <span className="block text-xs text-muted">{color.hex}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
