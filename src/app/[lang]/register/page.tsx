// /register: split layout. Start side: the pitch. End side: the sign-up form.
import type { Metadata } from "next";
import { getI18n, pageTitle } from "@/i18n/server";
import { RegisterForm } from "./RegisterForm";

export async function generateMetadata(): Promise<Metadata> {
  return { title: await pageTitle("register") };
}

export default async function RegisterPage() {
  const { t } = await getI18n();

  return (
    <main className="flex flex-1 flex-col lg:flex-row">
      <section className="bg-primary px-8 py-12 text-cream lg:flex lg:w-5/12 lg:flex-col lg:justify-center lg:px-14">
        <p className="text-sm font-medium uppercase tracking-widest text-accent">{t.register.eyebrow}</p>
        <h1 className="mt-3 text-4xl font-bold leading-tight lg:text-5xl">{t.register.heroTitle}</h1>
        <p className="mt-4 max-w-md text-cream/80">{t.register.heroText}</p>
        <ul className="mt-8 space-y-3">
          {t.register.points.map((point) => (
            <li key={point} className="flex items-start gap-3">
              <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-mint" aria-hidden />
              <span className="text-cream/90">{point}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-1 items-center justify-center px-6 py-12">
        <div className="w-full max-w-lg">
          <h2 className="text-3xl font-bold text-primary">{t.register.title}</h2>
          <p className="mt-2 mb-8 text-muted">{t.register.subtitle}</p>
          <RegisterForm />
        </div>
      </section>
    </main>
  );
}
