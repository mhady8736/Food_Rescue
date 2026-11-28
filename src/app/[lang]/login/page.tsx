// /login: a simple centered card with the login form.
import type { Metadata } from "next";
import { getI18n, pageTitle } from "@/i18n/server";
import { LoginForm } from "./LoginForm";

export async function generateMetadata(): Promise<Metadata> {
  return { title: await pageTitle("login") };
}

export default async function LoginPage() {
  const { t } = await getI18n();

  return (
    <main className="flex flex-1 items-center justify-center px-6 py-16">
      <div className="w-full max-w-md rounded-2xl bg-surface p-8 shadow-sm sm:p-10">
        <h1 className="text-3xl font-bold text-primary">{t.login.title}</h1>
        <p className="mt-2 mb-8 text-muted">{t.login.subtitle}</p>
        <LoginForm />
      </div>
    </main>
  );
}
