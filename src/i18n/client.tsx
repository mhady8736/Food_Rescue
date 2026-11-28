"use client";

// Translations for Client Components:  const { t, f, locale } = useI18n();
// The root layout puts the current language's dictionary in this provider.
import { createContext, use, useMemo } from "react";
import { type Locale, dirOf } from "./config";
import { type ApiErrorBody, translateError, translateFields } from "./core";
import type { Dictionary } from "./dictionaries/en";
import { createFormatter } from "./format";

type I18nValue = { locale: Locale; t: Dictionary };

const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({
  locale,
  dict,
  children,
}: {
  locale: Locale;
  dict: Dictionary;
  children: React.ReactNode;
}) {
  const value = useMemo(() => ({ locale, t: dict }), [locale, dict]);
  return <I18nContext value={value}>{children}</I18nContext>;
}

export function useI18n() {
  const value = use(I18nContext);
  if (!value) throw new Error("useI18n must be used inside <I18nProvider>.");
  const { locale, t } = value;
  return useMemo(
    () => ({
      locale,
      dir: dirOf(locale),
      t,
      f: createFormatter(locale, t),
      /** API error response -> message in the current language. */
      errorText: (body: ApiErrorBody) =>
        body.code ? translateError(t, body.code, body.params) : (body.error ?? t.errors.generic),
      /** API `fields` (field -> code) -> field -> translated message. */
      fieldErrors: (body: ApiErrorBody) => translateFields(t, body.fields),
    }),
    [locale, t],
  );
}
