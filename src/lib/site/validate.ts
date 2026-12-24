import type { Locale } from "@/lib/i18n/config";
import { parseLinks } from "./rich-text";
import { isTranslatable, SITE_PAGES, type SiteField, type SiteKey, type SiteValues } from "./types";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const HEX_COLOR_RE = /^#[0-9A-Fa-f]{6}$/;

function isHttpUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

/** Đường dẫn trong website, link http(s), gọi điện hoặc gửi email. */
export const isLink = (value: string) => /^\/(?![/\\])\S*$/.test(value) || /^(mailto|tel):\S+$/.test(value) || isHttpUrl(value);

function isTimeZone(value: string) {
  try {
    new Intl.DateTimeFormat("en", { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

/** Lỗi của một trường, hoặc null khi hợp lệ. Dùng chung cho form và API. */
export function fieldError(field: SiteField, value: unknown): string | null {
  if (field.type === "switch") return typeof value === "boolean" ? null : `${field.label} không hợp lệ.`;
  if (typeof value !== "string") return `${field.label} không hợp lệ.`;
  const text = value.trim();
  if (!text) return field.required ? `Hãy nhập ${field.label.toLowerCase()}.` : null;
  if (field.max && text.length > field.max) return `${field.label} tối đa ${field.max} ký tự.`;
  if (field.type === "email" && !EMAIL_RE.test(text)) return `${field.label} không đúng định dạng email.`;
  if (field.type === "url" && !isHttpUrl(text))
    return `${field.label} phải là đường dẫn bắt đầu bằng http:// hoặc https://.`;
  // Ảnh là file tải lên (/uploads/...) hoặc ảnh trên mạng
  if (field.type === "image" && !/^\/(?!\/)/.test(text) && !isHttpUrl(text)) return `${field.label} không hợp lệ.`;
  if (field.type === "link" && !isLink(text))
    return `${field.label} phải bắt đầu bằng / hoặc https://.`;
  if (field.links && parseLinks(text).some((part) => part.href !== undefined && !isLink(part.href)))
    return `${field.label} có liên kết không hợp lệ, liên kết phải bắt đầu bằng / hoặc https://.`;
  if (field.type === "select" && !field.options?.some((option) => option.value === text)) return `${field.label} không hợp lệ.`;
  if (field.name === "timeZone" && !isTimeZone(text)) return `${field.label} không hợp lệ.`;
  if (field.type === "color" && !HEX_COLOR_RE.test(text)) return `${field.label} phải là mã màu dạng #RRGGBB.`;
  if (field.type === "choice" && !field.options?.some((option) => option.value === text))
    return `${field.label} không hợp lệ.`;
  if (field.pattern && !new RegExp(field.pattern).test(text))
    return field.patternMessage ?? `${field.label} không hợp lệ.`;
  return null;
}

/** Các ô của trang `key` theo ngôn ngữ: bản tiếng Anh chỉ gồm ô chữ, ô nào cũng được bỏ trống. */
export function siteFields(key: SiteKey, locale: Locale = "en"): SiteField[] {
  const fields = SITE_PAGES[key].sections.flatMap((section) => section.fields);
  return locale === "en" ? fields : fields.filter(isTranslatable).map((field) => ({ ...field, required: false }));
}

/**
 * Lấy đúng các trường của trang `key` từ dữ liệu gửi lên, đã cắt khoảng trắng.
 * Bản tiếng Anh chỉ giữ ô đã dịch; ô trống hiện tiếng Việt trên trang /en.
 */
export function readSiteValues(
  key: SiteKey,
  body: unknown,
  locale: Locale = "en",
): { values: SiteValues } | { error: string } {
  if (!body || typeof body !== "object") return { error: "Dữ liệu không hợp lệ." };
  const input = body as Record<string, unknown>;
  const values: SiteValues = {};
  for (const field of siteFields(key, locale)) {
    const raw = locale === "en" ? input[field.name] : (input[field.name] ?? "");
    const error = fieldError(field, raw);
    if (error) return { error };
    const value = typeof raw === "string" ? raw.trim() : (raw as boolean);
    if (locale === "en" || value) values[field.name] = value;
  }
  return { values };
}
