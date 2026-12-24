"use client";

import { createContext, useContext, useMemo } from "react";
import { DEFAULT_LOCALE, localePath, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { applyTexts } from "@/lib/site/texts";

type I18n = { locale: Locale; t: ReturnType<typeof getDictionary>; href: (path: string) => string };

type I18nValue = { locale: Locale; texts: Record<string, string> };

const I18nContext = createContext<I18nValue>({ locale: DEFAULT_LOCALE, texts: {} });

/** Đặt trong layout `[lang]`; Client Component đọc bằng `useI18n()`. */
/** `texts`: chữ đã sửa trong quản trị, chỉ gồm chữ khác bản mặc định. */
export function I18nProvider({ locale, texts, children }: I18nValue & { children: React.ReactNode }) {
  const value = useMemo(() => ({ locale, texts }), [locale, texts]);
  return <I18nContext value={value}>{children}</I18nContext>;
}

export function useI18n(): I18n {
  const { locale, texts } = useContext(I18nContext);
  return useMemo(
    () => ({ locale, t: applyTexts(getDictionary(locale), texts), href: (path: string) => localePath(locale, path) }),
    [locale, texts],
  );
}
