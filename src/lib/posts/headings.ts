import { toSlug } from "@/lib/slug";
import { htmlToPlainText } from "./html";
import type { PostContentBlock } from "./types";

export type PublicPostHeading = { id: string; title: string };

/** Gắn `id` cho các `<h2>` để mục lục nhảy tới được, trùng tên thì thêm -2, -3… */
export function withHeadingIds(content: PostContentBlock[]) {
  const headings: PublicPostHeading[] = [];
  const used = new Set<string>();
  const blocks = content.map((block): PostContentBlock => {
    if (block.type !== "text") return block;
    const html = block.html.replace(/<h2>([\s\S]*?)<\/h2>/gi, (_, inner: string) => {
      const title = htmlToPlainText(inner);
      const base = toSlug(title) || "muc";
      let id = base;
      for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
      used.add(id);
      headings.push({ id, title });
      return `<h2 id="${id}">${inner}</h2>`;
    });
    return { ...block, html };
  });
  return { blocks, headings };
}
