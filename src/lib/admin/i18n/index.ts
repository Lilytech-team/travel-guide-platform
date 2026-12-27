import { ADMIN_EN } from "./en";
import { ADMIN_SR } from "./sr";
import MESSAGES from "./en/messages";

/*
 * Giao diện quản trị tiếng Anh / tiếng Serbia. Chuỗi tiếng Việt trong code chỉ là
 * khoá: `t("Bài viết")` trả về "Posts" (en) hoặc "Članci" (sr); khoá chưa có bản
 * dịch thì rơi về tiếng Anh rồi mới tới chính khoá.
 * Chuỗi có biến dùng `{tên}`: `t("Tối đa {n} ký tự", { n: 200 })`.
 * Bản dịch nằm trong ./en và ./sr (mỗi nhóm màn hình một file, cùng tên, cùng khoá).
 */
export const ADMIN_LOCALES = ["en", "sr"] as const;
export type AdminLocale = (typeof ADMIN_LOCALES)[number];
export const DEFAULT_ADMIN_LOCALE: AdminLocale = "en";
export const ADMIN_LOCALE_COOKIE = "admin_lang";

/** Locale dùng cho `toLocaleDateString` / `Intl.NumberFormat` trong trang quản trị. */
export const ADMIN_INTL_LOCALE: Record<AdminLocale, string> = { en: "en-GB", sr: "sr-Latn-RS" };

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
  if (locale === "sr") return (vi, params) => fill(ADMIN_SR[vi] ?? ADMIN_EN[vi] ?? vi, params);
  return (vi, params) => fill(ADMIN_EN[vi] ?? vi, params);
}

/** Mẫu của các câu có biến, câu nhiều chữ cố định xét trước để không bị mẫu ngắn nhận nhầm. */
const PATTERNS = Object.keys(MESSAGES)
  .filter((key) => /\{\w+\}/.test(key))
  .sort((a, b) => b.replace(/\{\w+\}/g, "").length - a.replace(/\{\w+\}/g, "").length)
  .map((key) => ({
    key,
    names: [...key.matchAll(/\{(\w+)\}/g)].map((match) => match[1]),
    regex: new RegExp(
      `^${key
        .split(/\{(\w+)\}/)
        .map((part, i) => (i % 2 ? (part === "n" || part === "max" ? "(\\d+)" : "(.+)") : part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")))
        .join("")}$`,
    ),
  }));

/**
 * Dịch câu tiếng Việt đã ghép sẵn biến do máy chủ trả về hoặc đã lưu trong DB
 * (vd. cảnh báo của hàng đợi AI, chạy nền nên không biết ngôn ngữ người xem).
 * Mỗi dòng một câu; câu không có mẫu thì giữ nguyên.
 */
export function adminMessage(t: AdminT, message: string): string {
  return message
    .split("\n")
    .map((line) => {
      if (line in ADMIN_EN) return t(line);
      for (const { key, names, regex } of PATTERNS) {
        const match = regex.exec(line);
        if (match) return t(key, Object.fromEntries(names.map((name, i) => [name, adminMessage(t, match[i + 1])])));
      }
      return line;
    })
    .join("\n");
}
