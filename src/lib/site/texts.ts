import { en, type Dictionary } from "@/lib/i18n/dictionaries/en";
import { ru } from "@/lib/i18n/dictionaries/ru";
import type { SitePage, SiteValues } from "./types";

/*
 * "Chữ giao diện": mọi chữ trong từ điển (`lib/i18n/dictionaries`) sửa được từ
 * quản trị. Tên ô là đường dẫn khoá, vd. "blog.readMore" hay "login.errors.banned".
 */

type Tree = { [key: string]: string | Tree };

function flatten(tree: Tree, prefix = ""): Record<string, string> {
  return Object.fromEntries(
    Object.entries(tree).flatMap(([key, value]) =>
      typeof value === "string" ? [[prefix + key, value]] : Object.entries(flatten(value, `${prefix}${key}.`)),
    ),
  );
}

export const TEXT_DEFAULTS = flatten(en);
export const TEXT_DEFAULTS_RU = flatten(ru);

/** Chỉ những chữ khác bản mặc định, để truyền xuống trình duyệt cho gọn. */
export function textOverrides(values: SiteValues, defaults: Record<string, string>): Record<string, string> {
  return Object.fromEntries(
    Object.entries(values).filter(
      (entry): entry is [string, string] => typeof entry[1] === "string" && entry[1] !== defaults[entry[0]],
    ),
  );
}

/** Từ điển `base` với các chữ đã sửa đè lên. */
export function applyTexts(base: Dictionary, overrides: Record<string, string>): Dictionary {
  if (Object.keys(overrides).length === 0) return base;
  const build = (tree: Tree, prefix: string): Tree =>
    Object.fromEntries(
      Object.entries(tree).map(([key, value]) => [
        key,
        typeof value === "string" ? (overrides[prefix + key] ?? value) : build(value, `${prefix}${key}.`),
      ]),
    );
  return build(base, "") as Dictionary;
}

const GROUP_TITLES: Record<keyof Dictionary, string> = {
  nav: "Tên mục dùng chung",
  common: "Chữ dùng chung",
  account: "Menu tài khoản",
  footer: "Footer và đăng ký nhận tin",
  login: "Đăng nhập và đăng ký",
  blog: "Trang bài viết",
  comments: "Bình luận",
  contact: "Trang và form liên hệ",
  profile: "Trang hồ sơ cá nhân",
  chat: "Khung chat AI",
  notFound: "Trang không tìm thấy (404)",
  home: "Trang chủ",
  guides: "Trang hướng dẫn viên",
  category: "Trang chuyên mục",
  page: "Trang thông tin",
};

export const TEXTS_PAGE: SitePage = {
  title: "Chữ trên giao diện",
  searchable: true,
  sections: (Object.keys(GROUP_TITLES) as (keyof Dictionary)[]).map((group) => ({
    title: GROUP_TITLES[group],
    fields: Object.entries(TEXT_DEFAULTS)
      .filter(([name]) => name.startsWith(`${group}.`))
      .map(([name, text]) => ({
        name,
        // Nhãn là chính chữ gốc để quản trị tìm được theo chữ đang thấy trên website
        label: text,
        literal: true,
        type: text.length > 90 ? ("textarea" as const) : ("text" as const),
        max: 500,
        hint:
          name === "home.highlights"
            ? "Các ý ngăn cách bằng dấu |."
            : /\{\w+\}/.test(text)
              ? "Giữ nguyên phần trong ngoặc nhọn {…}, website tự điền vào đó."
              : undefined,
      })),
  })),
};
