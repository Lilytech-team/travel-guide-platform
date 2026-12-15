import { lang } from "next/root-params";
import { DEFAULT_LOCALE, isLocale, localePath, type Locale } from "./config";
import { getDictionary } from "./dictionaries";

/** Ngôn ngữ của trang đang dựng; ngoài site công khai (quản trị) là tiếng Việt. */
export async function getLocale(): Promise<Locale> {
  const value = await lang();
  return isLocale(value) ? value : DEFAULT_LOCALE;
}

/** Ngôn ngữ, bản dịch và hàm tạo link theo ngôn ngữ cho Server Component. */
export async function getI18n() {
  const locale = await getLocale();
  return { locale, t: getDictionary(locale), href: (path: string) => localePath(locale, path) };
}

/**
 * `alternates` cho metadata: canonical theo ngôn ngữ hiện tại và hreflang trỏ
 * sang các bản còn lại.
 */
export function alternates(locale: Locale, path: string) {
  return {
    canonical: localePath(locale, path),
    languages: { en: path, ru: localePath("ru", path), "x-default": path },
  };
}
