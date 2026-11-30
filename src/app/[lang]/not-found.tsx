// 404 page in the visitor's language (used by notFound() and unknown URLs).
// It renders outside the (public) layout, so it brings its own navbar and footer.
import { SearchX } from "lucide-react";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { button } from "@/components/ui/button";
import { getI18n } from "@/i18n/server";

export default async function NotFound() {
  const { t } = await getI18n();
  return (
    <>
    <Navbar />
    <main id="main-content" tabIndex={-1} className="flex flex-1 items-center justify-center bg-gradient-to-b from-mint/35 to-cream px-6 py-20">
      <div className="flex max-w-xl flex-col items-center text-center">
        <span className="flex h-20 w-20 items-center justify-center rounded-3xl bg-white text-forest shadow-card" aria-hidden>
          <SearchX className="h-10 w-10" />
        </span>
        <p className="mt-6 font-heading text-6xl font-bold tracking-tight text-accent-strong">404</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-primary">{t.notFound.title}</h1>
        <p className="mt-3 text-muted">{t.notFound.text}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/donations" className={button("primary", "md")}>
            {t.notFound.home}
          </Link>
          <Link href="/" className={button("secondary", "md")}>
            {t.common.brand}
          </Link>
        </div>
      </div>
    </main>
    <Footer />
    </>
  );
}
