import type { PublicPost } from "./public";

/** Form bài viết ghi bản xem trước vào localStorage, tab /preview đọc lại. */
export const PREVIEW_STORAGE_KEY = "post-preview";

export const PREVIEW_PATH = "/preview";

/** Nội dung bài như trong form; mục lục được dựng lúc hiển thị. */
export type PostPreview = Omit<PublicPost, "views" | "excerpt" | "headings">;
