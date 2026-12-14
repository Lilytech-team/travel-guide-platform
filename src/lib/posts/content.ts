import { isStoredMediaUrl } from "@/lib/storage";
import { sanitizeRichText } from "./html";
import type { PostContentBlock } from "./types";
import { isVideoFile, videoEmbedUrl } from "./video";

/** Chuỗi đã cắt khoảng trắng và giới hạn độ dài; không phải chuỗi thì rỗng. */
export const str = (value: unknown, max = 500) => (typeof value === "string" ? value.trim().slice(0, max) : "");

/** Giới hạn cả bài, đủ cho bài rất dài mà không để một request nuốt hết bộ nhớ. */
const MAX_HTML = 200_000;
const MAX_BLOCKS = 200;

/**
 * Thân bài từ trình soạn (bài viết, trang thông tin): lọc HTML, bỏ đoạn rỗng;
 * ảnh, video phải là của site hoặc YouTube/Vimeo. Không hợp lệ thì null.
 */
export function readContent(raw: unknown): PostContentBlock[] | null {
  const blocks: PostContentBlock[] = [];
  let size = 0;
  for (const item of (Array.isArray(raw) ? raw : []).slice(0, MAX_BLOCKS)) {
    const block = (item ?? {}) as Record<string, unknown>;
    if (block.type === "text") {
      const html = sanitizeRichText(typeof block.html === "string" ? block.html : "");
      size += html.length;
      if (html.replace(/<br>|<p><\/p>/g, "").trim()) blocks.push({ type: "text", html });
    } else if (block.type === "image") {
      const src = str(block.src, 1000);
      if (!src || !isStoredMediaUrl(src)) return null;
      blocks.push({
        type: "image",
        src,
        alt: str(block.alt, 300),
        caption: str(block.caption, 300),
        prompt: str(block.prompt, 2000),
      });
    } else if (block.type === "video") {
      const raw = str(block.src, 1000);
      const src = isStoredMediaUrl(raw) && isVideoFile(raw) ? raw : videoEmbedUrl(raw);
      if (!src) return null;
      blocks.push({ type: "video", src, caption: str(block.caption, 300) });
    }
  }
  return size > MAX_HTML ? null : blocks;
}
