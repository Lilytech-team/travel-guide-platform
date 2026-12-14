/*
 * Ngôn ngữ của site công khai. Tiếng Việt là mặc định, giữ URL không tiền tố
 * (/bai-viet); tiếng Anh nằm dưới /en (/en/bai-viet). `proxy.ts` rewrite URL
 * không tiền tố sang segment `[lang]` = "vi". Trang quản trị không đa ngôn ngữ.
 */

export const LOCALES = ["vi", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "vi";

export const LOCALE_LABEL: Record<Locale, string> = { vi: "Tiếng Việt", en: "English" };
/** Cho Intl (ngày, số) và thẻ og:locale */
export const LOCALE_TAG: Record<Locale, string> = { vi: "vi-VN", en: "en-US" };
export const OG_LOCALE: Record<Locale, string> = { vi: "vi_VN", en: "en_US" };

export function isLocale(value: unknown): value is Locale {
  return LOCALES.includes(value as Locale);
}

/** Đường dẫn của `path` (bắt đầu bằng "/", không tiền tố ngôn ngữ) ở ngôn ngữ `locale`. */
export function localePath(locale: Locale, path: string): string {
  if (locale === DEFAULT_LOCALE || !path.startsWith("/")) return path;
  return path === "/" ? `/${locale}` : `/${locale}${path}`;
}

/** Tách tiền tố ngôn ngữ khỏi pathname trên trình duyệt. */
export function splitLocale(pathname: string): { locale: Locale; path: string } {
  for (const locale of LOCALES) {
    if (locale === DEFAULT_LOCALE) continue;
    if (pathname === `/${locale}`) return { locale, path: "/" };
    if (pathname.startsWith(`/${locale}/`)) return { locale, path: pathname.slice(locale.length + 1) };
  }
  return { locale: DEFAULT_LOCALE, path: pathname };
}

/** Thay `{name}` trong chuỗi dịch bằng giá trị tương ứng. */
export function format(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, name: string) => (name in values ? String(values[name]) : match));
}

/** Ngày "YYYY-MM-DD" của bài viết: 05/03/2026 (vi), Mar 5, 2026 (en). */
export function formatDay(iso: string, locale: Locale): string {
  const [y, m, d] = iso.split("-");
  if (locale === "vi") return `${d}/${m}/${y}`;
  const date = new Date(Date.UTC(Number(y), Number(m) - 1, Number(d)));
  return new Intl.DateTimeFormat(LOCALE_TAG[locale], { dateStyle: "medium", timeZone: "UTC" }).format(date);
}
