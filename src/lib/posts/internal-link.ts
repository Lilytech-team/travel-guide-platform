/*
 * Công cụ gắn internal link chạy trên máy chủ (không có DOM): tìm bài liên quan
 * bằng embeddings, để AI chọn cụm anchor có nguyên văn trong bài, và bọc anchor
 * ngay trong văn bản sẵn có (không chèn khối mới). Module `@/lib/internal-links`
 * ghép các phần này thành gợi ý → duyệt → áp dụng.
 */
import { generateJson } from "@/lib/ai/openai";
import type { Usage } from "@/lib/ai/pricing";
import { MAX_LINKS, type LinkParagraph, type LinkSuggestion } from "./ai-types";
import { embeddingText, findRelated, linkedSlugs, syncEmbeddings, type Related } from "./embeddings";
import { htmlToPlainText } from "./html";
import type { PostContentBlock } from "./types";

export type Meter = { add: (u: Usage) => void };

/** Số bài ứng viên đưa cho AI; AI chọn vài bài hợp với nội dung nhất. */
const CANDIDATES = 12;
/** Dưới mức này hai bài gần như chỉ chung chủ đề du lịch chung chung. */
export const MIN_SCORE = 0.3;

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["links"],
  properties: {
    links: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["paragraph", "anchor", "slug", "reason"],
        properties: {
          paragraph: { type: "integer" },
          anchor: { type: "string" },
          slug: { type: "string" },
          reason: { type: "string" },
        },
      },
    },
  },
};

const INSTRUCTIONS = `You are the SEO editor of a Siberia (Russia) travel-guide website, run by a private guiding service with English- and Russian-speaking local guides, and you add internal links to its English blog posts.
You receive the numbered paragraphs of the post being written and a list of published posts it can link to.
Choose at most ${MAX_LINKS} links. Rules:
- "anchor" must be a phrase that appears VERBATIM in that paragraph (exact same letters, punctuation and capitalisation), 2–8 words long, natural, and accurately describing the target post. Never use "here", "click here", "read more" or "this article".
- Do not use the "…" parts (that text is already linked).
- Only link when the paragraph genuinely talks about the target post's topic (same destination, season, itinerary or trip-planning question); fewer, relevant links beat many forced ones.
- Use each target post only once; at most one link per paragraph; spread links through the post.
- "slug" must be copied exactly from the list of target posts.
- "reason": one short sentence in English explaining why this link helps the reader.`;

const str = (value: unknown) => (typeof value === "string" ? value : "");

/**
 * Gợi ý các bài liên quan để gắn internal link: tìm bài đã đăng gần nghĩa nhất
 * (embedding) rồi để AI chọn cụm từ trong bài cho bài hợp nhất. `exclude`: slug
 * không được làm đích (vd bài đã đủ link vào). `sync` = false khi gọi hàng loạt
 * đã đồng bộ embedding một lần ở ngoài.
 */
export async function suggestRelatedLinks(input: {
  slug: string;
  title: string;
  excerpt: string;
  html: string;
  paragraphs: LinkParagraph[];
  max?: number;
  exclude?: string[];
  minScore?: number;
  sync?: boolean;
  meter?: Meter;
}): Promise<LinkSuggestion[]> {
  const { slug, title, html, paragraphs } = input;
  if (!title.trim() || !paragraphs.length) return [];

  if (input.sync !== false) await syncEmbeddings(input.meter);

  const minScore = input.minScore ?? MIN_SCORE;
  const related = (
    await findRelated({
      text: embeddingText({ title, excerpt: input.excerpt, html }),
      exclude: [slug, ...linkedSlugs(html), ...(input.exclude ?? [])].filter(Boolean),
      limit: CANDIDATES,
      meter: input.meter,
    })
  ).filter((r) => r.score >= minScore);

  return chooseAnchors({ title, paragraphs, related, max: input.max ?? MAX_LINKS, meter: input.meter });
}

/**
 * Để AI chọn cụm anchor trong `paragraphs` cho các bài đích `related`. Mỗi gợi ý
 * được đối chiếu lại với nội dung (anchor có nguyên văn trong đoạn, mỗi đích và
 * mỗi đoạn một lần) trước khi trả về. Dùng cả cho chiều ngược: bài cũ link tới
 * một bài mới (`related` chỉ có bài mới).
 */
export async function chooseAnchors(input: {
  title: string;
  paragraphs: LinkParagraph[];
  related: Related[];
  max: number;
  meter?: Meter;
}): Promise<LinkSuggestion[]> {
  const { title, paragraphs, related, max } = input;
  if (!related.length || !paragraphs.length || max <= 0) return [];

  const { links } = await generateJson<{
    links: { paragraph: number; anchor: string; slug: string; reason: string }[];
  }>({
    name: "internal_links",
    schema: SCHEMA,
    instructions: INSTRUCTIONS,
    input: [
      `Post being written: ${title}`,
      "",
      "Paragraphs:",
      ...paragraphs.map((p) => `[${p.index}] ${p.text}`),
      "",
      "Posts you can link to (slug — title — excerpt):",
      ...related.map((r) => `- ${r.post.slug} — ${r.post.title} — ${r.post.excerpt}`),
    ].join("\n"),
    meter: input.meter,
  });

  // AI được dặn quy tắc trong prompt; đây là chỗ thực sự bắt buộc chúng
  const byIndex = new Map(paragraphs.map((p) => [p.index, p.text]));
  const bySlug = new Map(related.map((r) => [r.post.slug, r]));
  const usedSlugs = new Set<string>();
  const usedParagraphs = new Set<number>();
  const suggestions: LinkSuggestion[] = [];
  for (const link of links) {
    const anchor = str(link.anchor).normalize("NFC").trim();
    const text = byIndex.get(link.paragraph);
    const target = bySlug.get(link.slug);
    if (
      !text ||
      !target ||
      anchor.length < 3 ||
      anchor.includes("…") ||
      !text.includes(anchor) ||
      usedSlugs.has(link.slug) ||
      usedParagraphs.has(link.paragraph)
    ) {
      continue;
    }
    usedSlugs.add(link.slug);
    usedParagraphs.add(link.paragraph);
    suggestions.push({
      paragraph: link.paragraph,
      anchor,
      slug: link.slug,
      title: target.post.title,
      score: target.score,
      reason: str(link.reason).trim(),
    });
    if (suggestions.length === max) break;
  }
  suggestions.sort((a, b) => a.paragraph - b.paragraph);
  return suggestions;
}

/** Chỉ giữ thẻ mở/đóng; mọi text giữa các thẻ là chỗ có thể gắn anchor. */
const TAG = /<\/?[a-zA-Z][^>]*>/g;

/**
 * Bọc lần xuất hiện đầu tiên chưa nằm trong `<a>` của `anchor` thành link. Chỉ
 * bọc được cụm gọn trong một đoạn chữ (không vắt qua thẻ đậm/nghiêng), giống
 * cách gắn link ở trình soạn. Trả về HTML mới, hoặc null nếu không tìm thấy.
 */
export function wrapFirstAnchor(html: string, anchor: string, href: string): string | null {
  const needle = anchor.normalize("NFC").trim();
  if (!needle) return null;
  const low = needle.toLowerCase();

  let out = "";
  let cursor = 0;
  let aDepth = 0;
  let done = false;

  const take = (seg: string) => {
    if (done || aDepth > 0 || !seg) {
      out += seg;
      return;
    }
    const idx = seg.toLowerCase().indexOf(low);
    if (idx < 0) {
      out += seg;
      return;
    }
    const match = seg.slice(idx, idx + needle.length);
    out += `${seg.slice(0, idx)}<a href="${href}">${match}</a>${seg.slice(idx + needle.length)}`;
    done = true;
  };

  TAG.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = TAG.exec(html))) {
    take(html.slice(cursor, m.index));
    out += m[0];
    if (/^<a[\s>]/i.test(m[0])) aDepth++;
    else if (/^<\/a\s*>/i.test(m[0])) aDepth = Math.max(0, aDepth - 1);
    cursor = TAG.lastIndex;
  }
  take(html.slice(cursor));

  return done ? out : null;
}

/** Chữ thuần của cả bài, để dò tên thương hiệu và từ khoá có trong bài không. */
export function contentPlainText(content: PostContentBlock[]): string {
  return content
    .flatMap((block) => (block.type === "text" ? [htmlToPlainText(block.html)] : []))
    .join("\n");
}

/**
 * Các đoạn văn (và mục danh sách) dạng chữ thuần, đánh số liên tục qua các khối
 * văn bản — bản máy chủ của `readParagraphs`. Chữ đã có link thay bằng "…" để
 * không gợi ý lại cụm đã link.
 */
export function serverParagraphs(content: PostContentBlock[]): LinkParagraph[] {
  const texts: string[] = [];
  for (const block of content) {
    if (block.type !== "text") continue;
    for (const match of block.html.matchAll(/<(p|li)\b[^>]*>([\s\S]*?)<\/\1>/gi)) {
      const [, tag, inner] = match;
      if (tag.toLowerCase() === "li" && /<p\b/i.test(inner)) continue; // li bọc <p>: tính theo <p>
      const text = inner
        .replace(/<a\b[^>]*>[\s\S]*?<\/a>/gi, " … ")
        .replace(/<[^>]+>/g, "")
        .replace(/&nbsp;/gi, " ")
        .replace(/&amp;/gi, "&")
        .replace(/&lt;/gi, "<")
        .replace(/&gt;/gi, ">")
        .normalize("NFC")
        .replace(/\s+/g, " ")
        .trim();
      texts.push(text);
    }
  }
  return texts
    .map((text, index) => ({ index, text }))
    .filter((p) => p.text.replace(/…/g, "").trim().length > 0);
}

/** Gắn từng anchor (theo thứ tự ưu tiên) vào khối văn bản đầu tiên chứa nó. */
export function applyAnchors(
  content: PostContentBlock[],
  anchors: { anchor: string; href: string }[],
): { content: PostContentBlock[]; applied: number } {
  const blocks: PostContentBlock[] = content.map((block) => ({ ...block }));
  const seen = new Set<string>();
  let applied = 0;
  for (const { anchor, href } of anchors) {
    const key = anchor.trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    for (const block of blocks) {
      if (block.type !== "text") continue;
      const next = wrapFirstAnchor(block.html, anchor, href);
      if (next) {
        block.html = next;
        applied++;
        seen.add(key);
        break;
      }
    }
  }
  return { content: blocks, applied };
}
