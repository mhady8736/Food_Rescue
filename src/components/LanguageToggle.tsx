"use client";

// EN / عربي switch: saves the choice in the "lang" cookie for a year, then reloads
// so every part of the page (server and client) comes back in the new language.
import { useI18n } from "@/i18n/client";
import { LOCALE_COOKIE } from "@/i18n/config";

export function LanguageToggle() {
  const { locale, t } = useI18n();
  const next = locale === "ar" ? "en" : "ar";

  function switchLanguage() {
    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
    window.location.reload();
  }

  return (
    <button
      type="button"
      onClick={switchLanguage}
      lang={next}
      aria-label={t.language.switchToName}
      title={t.language.switchToName}
      className="rounded-lg border border-forest/20 px-2.5 py-1.5 text-sm font-semibold text-forest hover:bg-surface"
    >
      {t.language.switchTo}
    </button>
  );
}
