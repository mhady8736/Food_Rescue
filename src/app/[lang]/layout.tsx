// Root layout. [lang] is "en" or "ar" (filled by proxy.ts from the cookie), so
// <html lang dir> is set per language and both versions can still be prerendered.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import "@fontsource-variable/outfit";
import "@fontsource-variable/lexend";
import "@fontsource-variable/cairo";
import "../globals.css";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { I18nProvider } from "@/i18n/client";
import { LOCALES, dirOf, isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getI18n } from "@/i18n/server";

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.meta.title, description: t.meta.description };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  return (
    <html lang={lang} dir={dirOf(lang)} className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-cream font-sans text-ink">
        <I18nProvider locale={lang} dict={getDictionary(lang)}>
          <Navbar />
          {/* "Skip to content" in the navbar jumps here. */}
          <div id="main-content" tabIndex={-1} className="flex flex-1 flex-col outline-none">
            {children}
          </div>
          <Footer />
        </I18nProvider>
      </body>
    </html>
  );
}
