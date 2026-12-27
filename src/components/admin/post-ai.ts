import { adminTranslator, type AdminT } from "@/lib/admin/i18n";
import { addCost, NO_COST, type Cost } from "@/lib/ai/pricing";
import { placeIllustrations, textsOf, withTexts } from "@/lib/posts/ai-blocks";
import type { IllustrationPlan, LinkParagraph, LinkSuggestion } from "@/lib/posts/ai-types";
import { postHref, type PostContentBlock } from "@/lib/posts/types";
import { withKeys, type EditorBlock } from "./post-editor";

export { coverPrompt } from "@/lib/posts/ai-blocks";

/*
 * Phần trình duyệt của viết bài bằng AI: gọi các API `/api/admin/posts/*`, đặt
 * ảnh minh hoạ vào đúng mục của bài, và gắn internal link vào các khối văn bản.
 */

type ImageBlock = Extract<PostContentBlock, { type: "image" }>;

/** Người gọi chưa truyền `t` thì báo lỗi bằng tiếng Anh (ngôn ngữ quản trị mặc định). */
const EN = adminTranslator("en");

async function post<T>(url: string, body: unknown, fallback: string): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).catch(() => null);
  const data = await response?.json().catch(() => null);
  if (!response?.ok) throw new Error(typeof data?.error === "string" ? data.error : fallback);
  return data as T;
}

/** Gọi `/api/admin/posts/ai` với một `action`. */
export const askAi = <T>(body: Record<string, unknown>, t: AdminT = EN) =>
  post<T & { cost?: Cost }>("/api/admin/posts/ai", body, t("AI đang bận, vui lòng thử lại."));

/** Vẽ một ảnh từ prompt; máy chủ lưu như ảnh tải lên và trả về URL. */
export async function generateAiImage(prompt: string, t: AdminT = EN): Promise<{ url: string; cost: Cost }> {
  const data = await post<{ url: string; cost?: Cost }>("/api/admin/posts/ai/image", { prompt }, t("Không tạo được ảnh."));
  return { url: data.url, cost: data.cost ?? NO_COST };
}

/**
 * Đọc bài, lên kế hoạch `count` ảnh kèm alt và chú thích, vẽ tất cả cùng lúc và
 * trả về các khối của bài với ảnh đã nằm đúng mục. `onProgress` nhận từng bước để hiện lên giao diện.
 */
export async function illustrate(
  title: string,
  keyword: string,
  html: string,
  count: number,
  onProgress: (message: string) => void,
  t: AdminT = EN,
): Promise<{ blocks: PostContentBlock[]; inserted: number; cost: Cost }> {
  onProgress(t("AI đang đọc bài và lên ý tưởng ảnh…"));
  const data = await askAi<{ images: IllustrationPlan[] }>({ action: "illustrate", title, keyword, html, count }, t);
  let cost = data.cost ?? NO_COST;
  if (!data.images.length) throw new Error(t("AI không đề xuất được ảnh nào."));

  onProgress(t("Đang vẽ {n} ảnh… (khoảng 20–30 giây)", { n: data.images.length }));
  const drawn = await Promise.allSettled(data.images.map((plan) => generateAiImage(plan.prompt, t)));
  const images: ImageBlock[] = [];
  const plans: IllustrationPlan[] = [];
  let failed = "";
  drawn.forEach((result, i) => {
    if (result.status === "rejected") {
      failed = result.reason instanceof Error ? result.reason.message : t("Không tạo được ảnh.");
      return;
    }
    const { prompt, alt, caption } = data.images[i];
    images.push({ type: "image", src: result.value.url, prompt, alt, caption });
    plans.push(data.images[i]);
    cost = addCost(cost, result.value.cost);
  });
  if (!images.length) throw new Error(failed || t("Không tạo được ảnh."));
  return { blocks: placeIllustrations(html, images, plans), inserted: images.length, cost };
}

/**
 * Các khối chữ của thân bài theo thứ tự: đoạn văn và mục danh sách, trừ mục
 * danh sách có `<p>` bên trong. Đánh số liên tục qua mọi khối văn bản, nên số
 * đoạn gửi lên API và số đoạn khi gắn link luôn khớp nhau.
 */
function paragraphsOf(root: ParentNode): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>("p, li")].filter(
    (el) => !(el.tagName === "LI" && el.querySelector("p")),
  );
}

const parse = (html: string) => new DOMParser().parseFromString(html, "text/html");

/** Chữ của đoạn, phần đã có link thay bằng "…". */
function freeText(el: HTMLElement): string {
  const copy = el.cloneNode(true) as HTMLElement;
  copy.querySelectorAll("a").forEach((a) => a.replaceWith(" … "));
  return (copy.textContent ?? "").normalize("NFC").replace(/\s+/g, " ").trim();
}

export function readParagraphs(blocks: PostContentBlock[]): LinkParagraph[] {
  const elements = blocks.flatMap((block) => (block.type === "text" ? paragraphsOf(parse(block.html).body) : []));
  return elements
    .map((el, index) => ({ index, text: freeText(el) }))
    .filter((p) => p.text.replace(/…/g, "").trim().length > 0);
}

/**
 * Bọc lần xuất hiện đầu tiên chưa có link của `anchor`. Chỉ bọc được cụm nằm
 * gọn trong một đoạn chữ — cụm vắt qua chữ đậm, nghiêng thì bỏ qua thay vì cắt đôi định dạng.
 */
function wrap(el: HTMLElement, anchor: string, href: string): boolean {
  const walker = el.ownerDocument.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node as Text;
    if (text.parentElement?.closest("a")) continue;
    const at = text.data.normalize("NFC").indexOf(anchor);
    if (at < 0) continue;
    // Chuẩn hoá có thể đổi độ dài chuỗi nên ghi lại node ở dạng NFC trước
    text.data = text.data.normalize("NFC");
    const middle = text.splitText(at);
    middle.splitText(anchor.length);
    const link = el.ownerDocument.createElement("a");
    link.href = href;
    middle.replaceWith(link);
    link.append(middle);
    return true;
  }
  return false;
}

/**
 * Gắn các link đã chọn vào bài. Khối nào đổi thì nhận khoá mới để ô soạn vẽ
 * lại nội dung (ô soạn chỉ đọc HTML ban đầu một lần).
 */
export function applyLinks(
  blocks: EditorBlock[],
  links: LinkSuggestion[],
): { blocks: EditorBlock[]; applied: number; skipped: number } {
  let offset = 0;
  let applied = 0;
  const next = blocks.map((block) => {
    if (block.type !== "text") return block;
    const doc = parse(block.html);
    const elements = paragraphsOf(doc.body);
    let changed = false;
    for (const link of links) {
      const el = elements[link.paragraph - offset];
      if (el && wrap(el, link.anchor, link.href ?? postHref(link.slug))) {
        applied++;
        changed = true;
      }
    }
    offset += elements.length;
    return changed ? withKeys([{ type: "text", html: doc.body.innerHTML }])[0] : block;
  });
  return { blocks: next, applied, skipped: links.length - applied };
}

export async function suggestLinks(
  input: {
    slug: string;
    title: string;
    excerpt: string;
    keyword: string;
    blocks: PostContentBlock[];
  },
  t: AdminT = EN,
): Promise<{ suggestions: LinkSuggestion[]; cost: Cost }> {
  const html = input.blocks.flatMap((block) => (block.type === "text" ? [block.html] : [])).join("");
  const data = await post<{ suggestions?: LinkSuggestion[]; cost?: Cost }>(
    "/api/admin/posts/links",
    {
      slug: input.slug,
      title: input.title,
      excerpt: input.excerpt,
      keyword: input.keyword,
      html,
      paragraphs: readParagraphs(input.blocks),
    },
    t("Không gợi ý được link."),
  );
  return { suggestions: data.suggestions ?? [], cost: data.cost ?? NO_COST };
}

/** Kết quả gắn internal link cho một bài trong lô. */
export type InternalLinkResult = {
  postId: string;
  title: string;
  ok: boolean;
  applied: number;
  homepage: boolean;
  self: boolean;
  related: number;
  error?: string;
};

/**
 * Gắn internal link hàng loạt cho các bài đã viết: máy chủ tự thêm link trang
 * chủ (tên thương hiệu), self-link (từ khoá) và tối đa 3 bài liên quan rồi lưu bài.
 */
export async function internalLinkPosts(
  items: { postId: string; keyword: string }[],
  t: AdminT,
): Promise<{ results: InternalLinkResult[]; cost: Cost }> {
  const data = await post<{ results?: InternalLinkResult[]; cost?: Cost }>(
    "/api/admin/posts/internal-link",
    { items },
    t("Không gắn được internal link."),
  );
  return { results: data.results ?? [], cost: data.cost ?? NO_COST };
}

/** Dịch bản tiếng Anh (bản gốc) sang tiếng Serbia; ảnh, video giữ nguyên, chỉ thay chữ. */
export async function translatePost(
  input: {
    title: string;
    excerpt: string;
    coverAlt: string;
    content: PostContentBlock[];
  },
  t: AdminT = EN,
  /** "sr": dịch bản tiếng Serbia thành bản gốc tiếng Anh. */
  from: "en" | "sr" = "en",
): Promise<{ title: string; excerpt: string; coverAlt: string; content: PostContentBlock[]; cost: Cost }> {
  const data = await askAi<{ title: string; excerpt: string; coverAlt: string; texts: string[] }>(
    {
      action: "translate",
      from,
      title: input.title,
      excerpt: input.excerpt,
      coverAlt: input.coverAlt,
      texts: textsOf(input.content),
    },
    t,
  );
  const content = withTexts(input.content, data.texts);
  return { title: data.title, excerpt: data.excerpt, coverAlt: data.coverAlt, content, cost: data.cost ?? NO_COST };
}
