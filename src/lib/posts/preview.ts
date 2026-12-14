import type { PublicPost } from "./public";

/** Form bài viết ghi bản xem trước vào localStorage, tab /xem-truoc đọc lại. */
export const PREVIEW_STORAGE_KEY = "post-preview";

export const PREVIEW_PATH = "/xem-truoc";

/** Nội dung bài như trong form; mục lục được dựng lúc hiển thị. */
export type PostPreview = Omit<PublicPost, "views" | "excerpt" | "headings">;
