import type { IllustrationPlan } from "./ai-types";
import type { PostContentBlock } from "./types";

/*
 * Phần thuần dữ liệu của viết bài bằng AI, dùng chung cho form bài viết ở trình
 * duyệt và hàng đợi viết bài chạy trên máy chủ.
 */

type ImageBlock = Extract<PostContentBlock, { type: "image" }>;

/** Prompt ảnh bìa mặc định khi người soạn chưa viết prompt. */
export const coverPrompt = (title: string) =>
  `Ảnh bìa blog minh hoạ cho bài viết "${title}". Phong cách ảnh chụp hiện đại, chuyên nghiệp, tông xanh dương, bố cục ngang, không chèn chữ, logo hay thương hiệu lên ảnh.`;

const plain = (html: string) =>
  html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

/**
 * Cắt thân bài thành các khối văn bản xen kẽ ảnh: mỗi ảnh vào mục `<h2>` đã
 * định, ngay sau đoạn đầu tiên của mục để ảnh theo sau ý nó minh hoạ. Khớp tên
 * mục chính xác trước, nên ảnh mà AI chép sai tên mục chỉ lấy mục còn trống.
 */
export function placeIllustrations(html: string, images: ImageBlock[], plans: IllustrationPlan[]): PostContentBlock[] {
  const heads = [...html.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi)];
  const sections = heads.map((match, i) => ({
    start: match.index + match[0].length,
    end: heads[i + 1]?.index ?? html.length,
    heading: plain(match[1]),
  }));
  const free = new Set(sections.map((_, i) => i));
  const place = new Map<number, ImageBlock>();
  const claim = (image: ImageBlock, pick: (i: number) => boolean) => {
    const index = [...free].find(pick);
    if (index === undefined) return false;
    free.delete(index);
    place.set(index, image);
    return true;
  };

  const pending: ImageBlock[] = [];
  images.forEach((image, i) => {
    const wanted = plain(plans[i].heading);
    const matched =
      claim(image, (s) => sections[s].heading === wanted) ||
      (!!wanted && claim(image, (s) => sections[s].heading.includes(wanted) || wanted.includes(sections[s].heading)));
    if (!matched) pending.push(image);
  });
  for (const image of pending) if (!claim(image, () => true)) break;

  const cuts = [...place.entries()]
    .map(([index, image]) => {
      const { start, end } = sections[index];
      const paragraph = html.slice(start, end).match(/<\/p>/i);
      return { at: start + (paragraph ? paragraph.index! + paragraph[0].length : 0), image };
    })
    .sort((a, b) => a.at - b.at);

  const blocks: PostContentBlock[] = [];
  let last = 0;
  for (const { at, image } of cuts) {
    blocks.push({ type: "text", html: html.slice(last, at) }, image);
    last = at;
  }
  blocks.push({ type: "text", html: html.slice(last) });
  return blocks;
}

/** Chữ trong thân bài theo thứ tự: HTML của khối văn bản, alt và chú thích ảnh, chú thích video. */
export const textsOf = (blocks: PostContentBlock[]) =>
  blocks.flatMap((block) =>
    block.type === "text" ? [block.html] : block.type === "image" ? [block.alt, block.caption] : [block.caption],
  );

/** Thay chữ của các khối bằng `texts` (cùng thứ tự với `textsOf`); thiếu đoạn nào thì đoạn đó để trống. */
export function withTexts(blocks: PostContentBlock[], texts: string[]): PostContentBlock[] {
  let i = 0;
  const next = () => texts[i++] ?? "";
  return blocks.map((block): PostContentBlock => {
    if (block.type === "text") return { ...block, html: next() };
    if (block.type === "image") return { ...block, alt: next(), caption: next() };
    return { ...block, caption: next() };
  });
}
