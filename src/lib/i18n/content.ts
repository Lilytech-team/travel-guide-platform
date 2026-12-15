/*
 * Bản tiếng Anh của nội dung nhập trong trang quản trị. Mỗi bảng có cột jsonb
 * `en` chỉ chứa các trường đã dịch; trường trống thì site hiện bản tiếng Việt.
 */

import type { PostContentBlock } from "@/lib/posts/types";
import type { Locale } from "./config";

/** Đè các chuỗi khác rỗng của `en` lên `base` khi xem bằng tiếng Anh. */
export function translate<T extends object>(
  locale: Locale,
  base: T,
  en: { [K in keyof T]?: unknown } | null | undefined,
): T {
  if (locale !== "en" || !en) return base;
  const result = { ...base };
  for (const key of Object.keys(base) as (keyof T)[]) {
    const value = en[key];
    const current = base[key];
    const filled =
      typeof current === "string"
        ? typeof value === "string" && value.trim() !== ""
        : Array.isArray(current) && Array.isArray(value) && value.length > 0;
    if (filled) result[key] = value as T[keyof T];
  }
  return result;
}

/** Tên của loại sản phẩm, chuyên mục bài viết... */
export type NameEn = { name?: string };

/** Chuyên mục: tên và đoạn giới thiệu hiện ở trang /danh-muc/<slug>. */
export type CategoryEn = NameEn & { description?: string };

/** Hướng dẫn viên: các trường chữ hiện ở trang /huong-dan-vien. */
export type GuideEn = {
  title?: string;
  languages?: string;
  regions?: string;
  summary?: string;
  bio?: string;
};

export type PostEn = {
  title?: string;
  excerpt?: string;
  coverAlt?: string;
  /** Rỗng thì hiện nội dung tiếng Việt */
  content?: PostContentBlock[];
};

export type PageEn = {
  title?: string;
  /** Rỗng thì hiện nội dung tiếng Việt */
  content?: PostContentBlock[];
};
