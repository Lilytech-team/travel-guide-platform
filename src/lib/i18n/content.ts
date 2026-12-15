/*
 * Bản tiếng Anh của nội dung nhập trong trang quản trị. Mỗi bảng có cột jsonb
 * `en` chỉ chứa các trường đã dịch; trường trống thì site hiện bản tiếng Việt.
 */

import type { PostContentBlock } from "@/lib/posts/types";
import type { Locale } from "./config";

/** Đè các chuỗi khác rỗng của `ru` lên `base` (tiếng Anh) khi xem bằng tiếng Nga. */
export function translate<T extends object>(
  locale: Locale,
  base: T,
  ru: { [K in keyof T]?: unknown } | null | undefined,
): T {
  if (locale !== "ru" || !ru) return base;
  const result = { ...base };
  for (const key of Object.keys(base) as (keyof T)[]) {
    const value = ru[key];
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
export type NameRu = { name?: string };

/** Chuyên mục: tên và đoạn giới thiệu hiện ở trang /category/<slug>. */
export type CategoryRu = NameRu & { description?: string };

/** Hướng dẫn viên: các trường chữ hiện ở trang /guides. */
export type GuideRu = {
  title?: string;
  languages?: string;
  regions?: string;
  summary?: string;
  bio?: string;
};

export type PostRu = {
  title?: string;
  excerpt?: string;
  coverAlt?: string;
  /** Rỗng thì hiện nội dung tiếng Anh */
  content?: PostContentBlock[];
};

export type PageRu = {
  title?: string;
  /** Rỗng thì hiện nội dung tiếng Anh */
  content?: PostContentBlock[];
};
