/*
 * Trang thông tin cố định ở cột "Thông tin" của footer. Dùng chung cho trang
 * công khai, trang quản trị và API. Nội dung mặc định dùng tới khi quản trị lưu
 * lần đầu; `{brand}` đổi thành tên thương hiệu, `{contact}` thành link trang
 * Liên hệ đúng ngôn ngữ.
 */

import type { PostContentBlock } from "@/lib/posts/types";
import { PAGE_TEXT_EN, PAGE_TEXT_SR } from "./defaults-text";

export const PAGE_SLUGS = ["about", "privacy", "terms"] as const;
export type PageSlug = (typeof PAGE_SLUGS)[number];

export const isPageSlug = (value: string): value is PageSlug => (PAGE_SLUGS as readonly string[]).includes(value);

export const MAX_PAGE_TITLE = 200;

/** Trang khi xem: đã chọn đúng ngôn ngữ. */
export type ContentPage = {
  slug: PageSlug;
  title: string;
  content: PostContentBlock[];
  visible: boolean;
  /** ISO; null khi trang chưa lưu lần nào */
  updatedAt: string | null;
};

/** Trang trong form quản trị: cả hai bản ngôn ngữ, bản tiếng Serbia để trống thì hiện tiếng Anh. */
export type ContentPageEdit = {
  slug: PageSlug;
  title: string;
  content: PostContentBlock[];
  visible: boolean;
  sr: { title: string; content: PostContentBlock[] };
  updatedAt: string | null;
};

type PageDefault = { title: string; content: PostContentBlock[] };

/** Nội dung mặc định (tiếng Anh) và bản tiếng Serbia, xem `./defaults-text`. */
export const PAGE_DEFAULTS: Record<PageSlug, PageDefault> = PAGE_TEXT_EN;
export const PAGE_DEFAULTS_SR: Record<PageSlug, PageDefault> = PAGE_TEXT_SR;

export const PAGE_ADMIN: Record<PageSlug, { label: string; description: string }> = {
  about: { label: "Giới thiệu", description: "Giới thiệu đội ngũ hướng dẫn viên và dịch vụ." },
  privacy: { label: "Chính sách bảo mật", description: "Cách thu thập và bảo vệ thông tin của khách." },
  terms: { label: "Điều khoản sử dụng", description: "Quy định khi khách dùng website." },
};
