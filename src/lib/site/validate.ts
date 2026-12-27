import type { AdminT } from "@/lib/admin/i18n";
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

/** Lỗi của một trường, hoặc null khi hợp lệ; câu tiếng Việt là khoá dịch, xem `localFieldError`. */
function fieldError(field: SiteField, value: unknown): string | null {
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

/** Nhãn của ô: khoá dịch, hoặc chính chữ của website khi `literal`. */
export const fieldLabel = (field: SiteField, t: AdminT) => (field.literal ? field.label : t(field.label));

/**
 * Lỗi của ô theo ngôn ngữ quản trị. `fieldError` trả câu tiếng Việt đã ghép nhãn;
 * gọi nó với nhãn `{label}` để lấy mẫu câu làm khoá dịch rồi điền nhãn đã dịch.
 */
export function localFieldError(field: SiteField, value: unknown, t: AdminT) {
  const template = fieldError({ ...field, label: "{label}" }, value);
  if (!template) return null;
  const key = field.max ? template.replace(` ${field.max} `, " {max} ") : template;
  const label = fieldLabel(field, t);
  return t(key, { label: key.startsWith("Hãy nhập") ? label.toLowerCase() : label, max: field.max ?? "" });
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
  locale: Locale,
  t: AdminT,
): { values: SiteValues } | { error: string } {
  if (!body || typeof body !== "object") return { error: t("Dữ liệu không hợp lệ.") };
  const input = body as Record<string, unknown>;
  const values: SiteValues = {};
  for (const field of siteFields(key, locale)) {
    const raw = locale === "en" ? input[field.name] : (input[field.name] ?? "");
    const error = localFieldError(field, raw, t);
    if (error) return { error };
    const value = typeof raw === "string" ? raw.trim() : (raw as boolean);
    if (locale === "en" || value) values[field.name] = value;
  }
  return { values };
}
