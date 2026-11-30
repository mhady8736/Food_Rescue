// /profile: the logged-in user edits their details and changes their password.
// Email and role are shown but can't be changed.
import type { Metadata } from "next";
import { ArrowRight, KeyRound, UserRound } from "lucide-react";
import Link from "next/link";
import { button } from "@/components/ui/button";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { card, noArrow } from "@/components/ui/styles";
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
    <main className="flex-1 pb-16">
      <PageHeader title={t.profile.title} subtitle={t.profile.subtitle} />
      <Container className="max-w-3xl pt-8">
        <Suspense fallback={<div className="h-112 animate-pulse rounded-2xl bg-surface" />}>
          <Forms />
        </Suspense>
      </Container>
    </main>
  );
}

async function Forms() {
  const [{ t }, user] = await Promise.all([getI18n(), getCurrentUser()]);
  if (!user) redirect("/login");

  return (
    <>
      <div className={`${card} flex flex-wrap items-center justify-between gap-4 p-5`}>
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-forest font-heading text-lg font-bold text-mint" aria-hidden>
            {user.name.trim().charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="truncate font-heading text-lg font-semibold text-primary"><bdi>{user.name}</bdi></p>
            <p className="text-sm text-muted">{t.roles[user.role]}</p>
          </div>
        </div>
        <Link href={`/users/${user.id}`} className={button("secondary", "sm")}>
          {noArrow(t.profile.viewPublic)}
          <ArrowRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden />
        </Link>
      </div>

      <section className={`${card} mt-6 p-5 sm:p-6`}>
        <h2 className="flex items-center gap-3 text-lg font-semibold text-primary">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-mint/60 text-primary">
            <UserRound className="h-5 w-5" aria-hidden />
          </span>
          {t.profile.detailsTitle}
        </h2>
        <dl className="mt-5 grid gap-3 rounded-xl border border-line bg-cream p-4 text-sm sm:grid-cols-2">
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

      <section className={`${card} mt-6 p-5 sm:p-6`}>
        <h2 className="flex items-center gap-3 text-lg font-semibold text-primary">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-mint/60 text-primary">
            <KeyRound className="h-5 w-5" aria-hidden />
          </span>
          {t.profile.passwordTitle}
        </h2>
        <PasswordForm />
      </section>
    </>
  );
}
