// The top of every inner page: optional back link, title, subtitle and actions,
// on a soft mint band that matches the landing page.
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { noArrow } from "@/components/ui/styles";

export function PageHeader({
  title,
  subtitle,
  eyebrow,
  back,
  actions,
  children,
}: {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  eyebrow?: React.ReactNode;
  back?: { href: string; label: string };
  actions?: React.ReactNode;
  /** Extra content under the title row (e.g. tabs or filters). */
  children?: React.ReactNode;
}) {
  return (
    <div className="border-b border-line bg-gradient-to-b from-mint/35 to-cream">
      <Container className="py-8 sm:py-10">
        {back && (
          <Link
            href={back.href}
            className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-forest hover:text-primary"
          >
            {/* "back" points left in English, right in Arabic */}
            <ArrowLeft className="h-4 w-4 rtl:-scale-x-100" aria-hidden />
            {noArrow(back.label)}
          </Link>
        )}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            {eyebrow && <p className="mb-1 text-sm font-medium text-forest">{eyebrow}</p>}
            <h1 className="text-3xl font-bold tracking-tight text-primary sm:text-4xl">{title}</h1>
            {subtitle && <p className="mt-2 max-w-2xl text-base text-muted sm:text-lg">{subtitle}</p>}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
        {children}
      </Container>
    </div>
  );
}
