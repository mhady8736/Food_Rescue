// /profile: the logged-in user edits their details and changes their password.
// Email and role are shown but can't be changed.
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getI18n, pageTitle } from "@/i18n/server";
import { getCurrentUser } from "@/lib/auth";
import { PasswordForm } from "./PasswordForm";
import { ProfileForm } from "./ProfileForm";

export async function generateMetadata(): Promise<Metadata> {
  return { title: await pageTitle("profile") };
}

export default async function ProfilePage() {
  const { t } = await getI18n();
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="text-3xl font-bold text-primary sm:text-4xl">{t.profile.title}</h1>
      <p className="mt-2 text-muted">{t.profile.subtitle}</p>
      <Suspense fallback={<div className="mt-8 h-112 animate-pulse rounded-2xl bg-surface" />}>
        <Forms />
      </Suspense>
    </main>
  );
}

async function Forms() {
  const [{ t }, user] = await Promise.all([getI18n(), getCurrentUser()]);
  if (!user) redirect("/login");

  return (
    <>
      <Link href={`/users/${user.id}`} className="mt-3 inline-block text-sm font-medium text-forest hover:underline">
        {t.profile.viewPublic}
      </Link>

      <section className="mt-8 rounded-2xl border border-ink/10 bg-white p-5 sm:p-6">
        <h2 className="text-xl font-semibold text-primary">{t.profile.detailsTitle}</h2>
        <dl className="mt-4 grid gap-3 rounded-xl bg-surface p-4 text-sm sm:grid-cols-2">
          <div className="min-w-0">
            <dt className="text-muted">{t.profile.email}</dt>
            <dd className="truncate font-medium"><bdi dir="ltr">{user.email}</bdi></dd>
          </div>
          <div>
            <dt className="text-muted">{t.profile.role}</dt>
            <dd className="font-medium">{t.roles[user.role]}</dd>
          </div>
        </dl>
        <ProfileForm
          user={{ name: user.name, phone: user.phone, address: user.address, lat: user.lat, lng: user.lng }}
        />
      </section>

      <section className="mt-6 rounded-2xl border border-ink/10 bg-white p-5 sm:p-6">
        <h2 className="text-xl font-semibold text-primary">{t.profile.passwordTitle}</h2>
        <PasswordForm />
      </section>
    </>
  );
}
