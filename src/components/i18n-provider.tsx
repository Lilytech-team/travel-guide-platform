"use client";

import { createContext, useContext, useMemo } from "react";
import { DEFAULT_LOCALE, localePath, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

type I18n = { locale: Locale; t: ReturnType<typeof getDictionary>; href: (path: string) => string };

const I18nContext = createContext<Locale>(DEFAULT_LOCALE);

/** Đặt trong layout `[lang]`; Client Component đọc bằng `useI18n()`. */
export function I18nProvider({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return <I18nContext value={locale}>{children}</I18nContext>;
}

export function useI18n(): I18n {
  const locale = useContext(I18nContext);
  return useMemo(
    () => ({ locale, t: getDictionary(locale), href: (path: string) => localePath(locale, path) }),
    [locale],
  );
}
