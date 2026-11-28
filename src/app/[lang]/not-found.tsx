// 404 page in the visitor's language (used by notFound() and unknown URLs).
import Link from "next/link";
import { getI18n } from "@/i18n/server";

export default async function NotFound() {
  const { t } = await getI18n();
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center px-6 py-20 text-center">
      <p className="font-heading text-6xl font-bold text-accent">404</p>
      <h1 className="mt-4 text-3xl font-bold text-primary">{t.notFound.title}</h1>
      <p className="mt-2 text-muted">{t.notFound.text}</p>
      <Link
        href="/donations"
        className="mt-8 rounded-lg bg-primary px-5 py-2.5 font-semibold text-cream hover:bg-forest"
      >
        {t.notFound.home}
      </Link>
    </main>
  );
}
