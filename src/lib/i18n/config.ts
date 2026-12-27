/*
 * Ngôn ngữ của site công khai. Tiếng Anh là mặc định, giữ URL không tiền tố
 * (/blog); tiếng Serbia (chữ Latin) nằm dưới /sr (/sr/blog). next.config.ts
 * rewrite URL không tiền tố sang segment `[lang]` = "en".
 */

export const LOCALES = ["en", "sr"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

export const LOCALE_LABEL: Record<Locale, string> = { en: "English", sr: "Srpski" };
/** Thuộc tính lang của trang: tiếng Serbia viết bằng chữ Latin, không ghi rõ thì trình duyệt hiểu là chữ Kirin. */
export const HTML_LANG: Record<Locale, string> = { en: "en", sr: "sr-Latn" };
/** Cho Intl (ngày, số) và thẻ og:locale */
export const LOCALE_TAG: Record<Locale, string> = { en: "en-GB", sr: "sr-Latn-RS" };
export const OG_LOCALE: Record<Locale, string> = { en: "en_GB", sr: "sr_RS" };

export function isLocale(value: unknown): value is Locale {
  return LOCALES.includes(value as Locale);
}

/** Đường dẫn của `path` (bắt đầu bằng "/", không tiền tố ngôn ngữ) ở ngôn ngữ `locale`. */
export function localePath(locale: Locale, path: string): string {
  if (locale === DEFAULT_LOCALE || !path.startsWith("/")) return path;
  return path === "/" ? `/${locale}` : `/${locale}${path}`;
}

/**
 * Tách tiền tố ngôn ngữ khỏi pathname. Trên trình duyệt trang tiếng Anh không có tiền tố,
 * nhưng khi dựng HTML ở máy chủ `usePathname` trả địa chỉ sau rewrite (/en/...), nên bỏ cả /en.
 */
export function splitLocale(pathname: string): { locale: Locale; path: string } {
  for (const locale of LOCALES) {
    if (pathname === `/${locale}`) return { locale, path: "/" };
    if (pathname.startsWith(`/${locale}/`)) return { locale, path: pathname.slice(locale.length + 1) };
  }
  return { locale: DEFAULT_LOCALE, path: pathname };
}

/** Thay `{name}` trong chuỗi dịch bằng giá trị tương ứng. */
export function format(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, name: string) => (name in values ? String(values[name]) : match));
}

/** Ngày "YYYY-MM-DD" của bài viết: 5 Mar 2026 (en), 5. 3. 2026. (sr). */
export function formatDay(iso: string, locale: Locale): string {
  const [y, m, d] = iso.split("-");
  const date = new Date(Date.UTC(Number(y), Number(m) - 1, Number(d)));
  return new Intl.DateTimeFormat(LOCALE_TAG[locale], { dateStyle: "medium", timeZone: "UTC" }).format(date);
}
