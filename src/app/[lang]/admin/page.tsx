// /admin: admins only (checked here on the server, and again in every /api/admin route).
// Counters at the top, then two tabs: Users (?tab=users) and Donations (?tab=donations).
// Search/filter forms are plain GET forms, so the filters live in the URL.
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Search, ShieldAlert } from "lucide-react";
import { inputClass } from "@/components/form-styles";
import { button } from "@/components/ui/button";
import { Container } from "@/components/ui/Container";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { card } from "@/components/ui/styles";
import { Tabs } from "@/components/ui/Tabs";
import { DonationPhoto } from "@/components/DonationPhoto";
import { StatusBadge } from "@/components/StatusBadge";
import { fmt, plural } from "@/i18n/core";
import { getI18n, pageTitle } from "@/i18n/server";
import {
  DONATION_STATUSES,
  adminDonationsQuery,
  adminUsersQuery,
  getAdminCounters,
  listAllDonations,
  listUsers,
} from "@/lib/admin";
import { getCurrentUser } from "@/lib/auth";
import { ROLES } from "@/lib/validation";
import { AdminDonationActions, AdminUserActions } from "./AdminActions";

export async function generateMetadata(): Promise<Metadata> {
  return { title: await pageTitle("admin") };
}

type SearchParams = PageProps<"/[lang]/admin">["searchParams"];
type Query = Awaited<SearchParams>;
const one = (v: string | string[] | undefined) => {
  const s = (Array.isArray(v) ? v[0] : v)?.trim();
  return s ? s : undefined;
};

export default function AdminPage({ searchParams }: PageProps<"/[lang]/admin">) {
  return (
    <main className="flex-1 pb-16">
      <Suspense fallback={<div className="h-96 animate-pulse bg-mint/20" />}>
        <Admin searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Admin({ searchParams }: { searchParams: SearchParams }) {
  const [{ t }, user, query] = await Promise.all([getI18n(), getCurrentUser(), searchParams]);
  if (!user) redirect("/login");
  if (user.role !== "admin") {
    return (
      <Container className="pt-10">
        {/* h1 for the page; EmptyState's own heading is h2 */}
        <h1 className="sr-only">{t.admin.forbiddenTitle}</h1>
        <EmptyState icon={ShieldAlert} title={t.admin.forbiddenTitle} text={t.admin.forbiddenText} />
      </Container>
    );
  }

  const tab = one(query.tab) === "donations" ? "donations" : "users";

  return (
    <>
      <PageHeader title={t.admin.title} subtitle={t.admin.subtitle} />
      <Container className="pt-8">
        <Counters />
        <Tabs
          label={t.admin.tabsLabel}
          tabs={[
            { href: "/admin?tab=users", label: t.admin.users, active: tab === "users" },
            { href: "/admin?tab=donations", label: t.admin.donations, active: tab === "donations" },
          ]}
        />
        {tab === "users" ? <UsersTab adminId={user.id} query={query} /> : <DonationsTab query={query} />}
      </Container>
    </>
  );
}

// ---------- counters

async function Counters() {
  const { t, f } = await getI18n();
  const c = await getAdminCounters();
  const sum = (o: Record<string, number>) => Object.values(o).reduce((a, b) => a + b, 0);

  const groups = [
    { title: t.admin.users, rows: Object.entries(c.users).map(([k, n]) => [t.roles[k as keyof typeof t.roles], n] as const) },
    { title: t.admin.donations, rows: Object.entries(c.donations).map(([k, n]) => [f.status(k), n] as const) },
    { title: t.admin.reservations, rows: Object.entries(c.reservations).map(([k, n]) => [f.status(k), n] as const) },
  ];

  return (
    <section aria-label={t.admin.countersLabel} className="grid gap-4 md:grid-cols-3">
      {groups.map((g) => (
        <div key={g.title} className={`${card} p-5`}>
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="font-semibold text-primary">{g.title}</h2>
            <span className="text-sm text-muted">
              {fmt(t.admin.total, { count: f.number(sum(Object.fromEntries(g.rows))) })}
            </span>
          </div>
          <dl className="mt-3 space-y-1.5 text-sm">
            {g.rows.map(([label, n]) => (
              <div key={label} className="flex justify-between gap-3">
                <dt className="text-muted">{label}</dt>
                <dd className="font-heading font-semibold text-primary">{f.number(n)}</dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </section>
  );
}

// ---------- users tab

async function UsersTab({ adminId, query }: { adminId: number; query: Query }) {
  const { t, f, locale } = await getI18n();
  const parsed = adminUsersQuery.safeParse({ q: one(query.q), role: one(query.role) });
  const filters = parsed.success ? parsed.data : {};
  const users = await listUsers(filters);

  return (
    <section className="mt-6">
      <form method="get" action="/admin" className={`mt-6 grid gap-3 ${card} p-3 sm:grid-cols-[2fr_1fr_auto] sm:p-4`}>
        <input type="hidden" name="tab" value="users" />
        <input
          name="q"
          type="search"
          defaultValue={filters.q ?? ""}
          placeholder={t.admin.searchUsers}
          aria-label={t.admin.searchUsers}
          className={inputClass}
        />
        <select name="role" defaultValue={filters.role ?? ""} aria-label={t.profile.role} className={inputClass}>
          <option value="">{t.admin.allRoles}</option>
          {ROLES.map((r) => (
            <option key={r} value={r}>{t.roles[r]}</option>
          ))}
        </select>
        <button type="submit" className={button("primary", "md")}>
          <Search className="h-4 w-4" aria-hidden />
          {t.admin.search}
        </button>
      </form>

      <p className="mt-4 text-sm text-muted">{plural(locale, t.admin.results, users.length)}</p>

      {users.length === 0 ? (
        <p className="mt-3 rounded-2xl border border-dashed border-forest/20 bg-white/60 px-6 py-10 text-center text-muted">{t.admin.noUsers}</p>
      ) : (
        <ul className={`mt-3 divide-y divide-line overflow-hidden ${card}`}>
          {users.map((u) => (
            <li key={u.id} className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2">
                  <Link href={`/users/${u.id}`} className="font-semibold text-primary hover:underline">
                    <bdi>{u.name}</bdi>
                  </Link>
                  {u.id === adminId && <span className="text-xs text-muted">{t.admin.you}</span>}
                  <span className="rounded-full bg-surface px-2.5 py-1 text-xs font-medium text-muted">{t.roles[u.role]}</span>
                  <StatusBadge status={u.status} />
                </p>
                <p className="mt-0.5 truncate text-sm text-muted">
                  <bdi dir="ltr">{u.email}</bdi>
                </p>
                <p className="mt-0.5 text-xs text-muted">{fmt(t.admin.joined, { date: f.date(u.createdAt) })}</p>
              </div>
              {u.id !== adminId && <AdminUserActions userId={u.id} name={u.name} status={u.status} />}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

// ---------- donations tab

async function DonationsTab({ query }: { query: Query }) {
  const { t, f, locale } = await getI18n();
  const parsed = adminDonationsQuery.safeParse({ q: one(query.q), status: one(query.status) });
  const filters = parsed.success ? parsed.data : {};
  const donations = await listAllDonations(filters);
  const now = new Date();

  return (
    <section className="mt-6">
      <form method="get" action="/admin" className={`mt-6 grid gap-3 ${card} p-3 sm:grid-cols-[2fr_1fr_auto] sm:p-4`}>
        <input type="hidden" name="tab" value="donations" />
        <input
          name="q"
          type="search"
          defaultValue={filters.q ?? ""}
          placeholder={t.admin.searchDonations}
          aria-label={t.admin.searchDonations}
          className={inputClass}
        />
        <select name="status" defaultValue={filters.status ?? ""} aria-label={t.admin.allStatuses} className={inputClass}>
          <option value="">{t.admin.allStatuses}</option>
          {DONATION_STATUSES.map((s) => (
            <option key={s} value={s}>{f.status(s)}</option>
          ))}
        </select>
        <button type="submit" className={button("primary", "md")}>
          <Search className="h-4 w-4" aria-hidden />
          {t.admin.search}
        </button>
      </form>

      <p className="mt-4 text-sm text-muted">{plural(locale, t.admin.results, donations.length)}</p>

      {donations.length === 0 ? (
        <p className="mt-3 rounded-2xl border border-dashed border-forest/20 bg-white/60 px-6 py-10 text-center text-muted">{t.admin.noDonations}</p>
      ) : (
        <ul className={`mt-3 divide-y divide-line overflow-hidden ${card}`}>
          {donations.map((d) => (
            <li key={d.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 flex-1 gap-3">
              <DonationPhoto imageFile={d.imageFile} foodType={d.foodType} alt="" className="h-14 w-14 shrink-0 rounded-lg" iconClass="text-2xl" />
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2">
                  <Link href={`/donations/${d.id}`} className="font-semibold text-primary hover:underline">
                    {f.quantity(d.quantity, d.unit)} · {f.food(d.foodType)}
                  </Link>
                  <StatusBadge status={d.status} />
                </p>
                {/* dir="auto": the text keeps its own direction (so "…" lands at its end); rtl:text-right ltr:text-left still lines it up with an Arabic page */}
          <p dir="auto" className="mt-0.5 line-clamp-1 text-sm text-muted rtl:text-right ltr:text-left">{d.description}</p>
                <p className="mt-0.5 text-xs text-muted">
                  {fmt(t.admin.donor, { name: d.donor.name })} · {f.timeAgo(d.createdAt, now)}
                </p>
              </div>
              </div>
              <AdminDonationActions
                donationId={d.id}
                status={d.status}
                hasActiveReservation={d.hasActiveReservation}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
