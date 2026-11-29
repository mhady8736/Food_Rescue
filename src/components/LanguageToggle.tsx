"use client";

// EN / عربي switch: saves the choice in the "lang" cookie for a year, then reloads
// so every part of the page (server and client) comes back in the new language.
import { Globe } from "lucide-react";
import { useI18n } from "@/i18n/client";
import { LOCALE_COOKIE } from "@/i18n/config";

export function switchLanguage(next: string) {
  document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
  window.location.reload();
}

export function LanguageToggle({ className = "" }: { className?: string }) {
  const { locale, t } = useI18n();
  const next = locale === "ar" ? "en" : "ar";

  return (
    <button
      type="button"
      onClick={() => switchLanguage(next)}
      aria-label={t.language.switchToName}
      title={t.language.switchToName}
      className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-sm font-semibold text-forest transition-colors hover:bg-forest/5 ${className}`}
    >
      <Globe className="h-4 w-4" aria-hidden />
      <span lang={next}>{t.language.switchTo}</span>
    </button>
  );
}
