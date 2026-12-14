import { ADMIN_EN } from "./en";

/*
 * Giao diện quản trị song ngữ. Chuỗi tiếng Việt trong code chính là khoá:
 * `t("Bài viết")` trả về "Posts" khi chọn tiếng Anh, chưa có bản dịch thì giữ tiếng Việt.
 * Chuỗi có biến dùng `{tên}`: `t("Tối đa {n} ký tự", { n: 200 })`.
 * Bản dịch tiếng Anh nằm trong ./en (mỗi nhóm màn hình một file).
 */
export const ADMIN_LOCALES = ["vi", "en"] as const;
export type AdminLocale = (typeof ADMIN_LOCALES)[number];
export const DEFAULT_ADMIN_LOCALE: AdminLocale = "vi";
export const ADMIN_LOCALE_COOKIE = "admin_lang";

/** Locale dùng cho `toLocaleDateString` / `Intl.NumberFormat` trong trang quản trị. */
export const ADMIN_INTL_LOCALE: Record<AdminLocale, string> = { vi: "vi-VN", en: "en-GB" };

export type AdminParams = Record<string, string | number>;
export type AdminT = (vi: string, params?: AdminParams) => string;

export function isAdminLocale(value: unknown): value is AdminLocale {
  return typeof value === "string" && (ADMIN_LOCALES as readonly string[]).includes(value);
}

function fill(text: string, params?: AdminParams) {
  if (!params) return text;
  return text.replace(/\{(\w+)\}/g, (match, key: string) => (key in params ? String(params[key]) : match));
}

export function adminTranslator(locale: AdminLocale): AdminT {
  if (locale === "vi") return (vi, params) => fill(vi, params);
  return (vi, params) => fill(ADMIN_EN[vi] ?? vi, params);
}
