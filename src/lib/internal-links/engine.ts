import { eq, inArray } from "drizzle-orm";
import { revalidatePath, revalidateTag } from "next/cache";
import { db, schema } from "@/lib/db";
import type { PostContentBlock } from "@/lib/db/schema";
import { embeddingText, findRelated, syncEmbeddings } from "@/lib/posts/embeddings";
import { sanitizeRichText } from "@/lib/posts/html";
import { applyAnchors, chooseAnchors, contentPlainText, serverParagraphs, suggestRelatedLinks, type Meter } from "@/lib/posts/internal-link";
import { POSTS_TAG } from "@/lib/posts/public";
import { postHref } from "@/lib/posts/types";
import { getSiteContent } from "@/lib/site/store";
import { buildGraph, htmlOf, internalAnchors, internalPath, loadPosts, slugOfPath, type LoadedPost } from "./graph";
import { getInternalLinkSettings } from "./settings";
import type { InternalLinkSettings, LinkKind, LinkProposal, RunResult } from "./types";

/*
 * Gắn internal link cho một bài theo hai chiều:
 *   - Link ra: tên thương hiệu → trang chủ, từ khoá → chính bài (tuỳ chọn), và
 *     vài bài liên quan (embeddings + AI chọn anchor).
 *   - Link vào: tìm bài khác gần nghĩa rồi chèn vào đó một anchor trỏ về bài này,
 *     để bài mới (hoặc bài chưa có link vào) không đứng một mình.
 * Bài đã có `maxIncoming` link vào thì không được chọn làm đích nữa.
 * `planPostLinks` chỉ đề xuất; `applyProposals` mới ghi vào bài.
 */

const messageOf = (e: unknown) => (e instanceof Error && e.message ? e.message : "lỗi không rõ");

/** Đoạn văn chứa anchor (không phân biệt hoa thường), để người duyệt xem ngữ cảnh. */
function contextOf(content: PostContentBlock[], anchor: string): string {
  const low = anchor.toLowerCase();
  return serverParagraphs(content).find((p) => p.text.toLowerCase().includes(low))?.text ?? "";
}

/** Từ khoá của bài: lấy từ lần viết bằng AI gần nhất, bài viết tay thì không có. */
async function keywordOf(postId: string): Promise<string> {
  const { postAiJob } = schema;
  const rows = await db
    .select({ keyword: postAiJob.keyword, createdAt: postAiJob.createdAt })
    .from(postAiJob)
    .where(eq(postAiJob.postId, postId));
  rows.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  return rows[0]?.keyword.trim() ?? "";
}

export async function planPostLinks(input: {
  postId: string;
  /** Bỏ trống thì lấy từ khoá của lần viết AI gần nhất. */
  keyword?: string;
  settings?: InternalLinkSettings;
  meter?: Meter;
}): Promise<{ proposals: LinkProposal[]; warnings: string[] }> {
  const settings = input.settings ?? (await getInternalLinkSettings());
  const posts = await loadPosts();
  const subject = posts.find((p) => p.id === input.postId);
  if (!subject) throw new Error("Không tìm thấy bài viết.");

  const graph = buildGraph(posts);
  const incomingOf = (slug: string) => graph.incoming.get(slug)?.size ?? 0;
  const proposals: LinkProposal[] = [];
  const warnings: string[] = [];
  const plain = contentPlainText(subject.content).toLowerCase();
  const subjectHref = postHref(subject.slug);
  const existing = new Set(internalAnchors(subject.content).map((a) => a.path));
  const usedAnchors = new Set<string>();

  const outgoing = (kind: LinkKind, anchor: string, href: string, targetTitle: string, extra?: Partial<LinkProposal>) => {
    usedAnchors.add(anchor.toLowerCase());
    proposals.push({
      kind,
      sourceId: subject.id,
      sourceTitle: subject.title,
      href,
      targetTitle,
      anchor,
      context: contextOf(subject.content, anchor),
      ...extra,
    });
  };

  // 1) Trang chủ: tên thương hiệu có trong bài
  if (settings.homepage && !existing.has("/")) {
    const brand = (await getSiteContent("footer")).brandName.trim();
    if (brand.length >= 2 && plain.includes(brand.toLowerCase())) outgoing("homepage", brand, "/", "Trang chủ");
  }

  // 2) Self-link: từ khoá của bài
  if (settings.self && !existing.has(subjectHref)) {
    const keyword = (input.keyword ?? (await keywordOf(subject.id))).trim();
    if (keyword && plain.includes(keyword.toLowerCase()) && !usedAnchors.has(keyword.toLowerCase())) {
      outgoing("self", keyword, subjectHref, subject.title);
    }
  }

  if (settings.related <= 0 && settings.reverse <= 0) return { proposals, warnings };

  try {
    await syncEmbeddings(input.meter);
  } catch (e) {
    // Vẫn tìm được với vector cũ; chỉ bài vừa sửa có thể chưa được tính
    warnings.push(`Không đồng bộ được embeddings: ${messageOf(e)}`);
  }

  // 3) Link ra tới bài liên quan; bỏ bài đã đủ link vào
  if (settings.related > 0) {
    try {
      const full = posts.filter((p) => p.slug !== subject.slug && incomingOf(p.slug) >= settings.maxIncoming);
      const suggestions = await suggestRelatedLinks({
        slug: subject.slug,
        title: subject.title,
        excerpt: subject.excerpt,
        html: htmlOf(subject.content),
        paragraphs: serverParagraphs(subject.content),
        max: settings.related,
        exclude: full.map((p) => p.slug),
        minScore: settings.minScore,
        sync: false,
        meter: input.meter,
      });
      for (const s of suggestions) {
        if (usedAnchors.has(s.anchor.toLowerCase())) continue;
        outgoing("related", s.anchor, postHref(s.slug), s.title, { score: s.score, reason: s.reason });
      }
      if (full.length) warnings.push(`${full.length} bài đã đủ ${settings.maxIncoming} link vào nên không được chọn làm đích.`);
    } catch (e) {
      warnings.push(`Không gợi ý được link ra: ${messageOf(e)}`);
    }
  }

  // 4) Link vào: bài khác gần nghĩa chèn link trỏ về bài này
  if (settings.reverse > 0) {
    const slots = settings.maxIncoming - incomingOf(subject.slug);
    if (slots <= 0) {
      warnings.push(`Bài đã có ${incomingOf(subject.slug)} link vào (tối đa ${settings.maxIncoming}), không thêm link vào.`);
    } else {
      try {
        proposals.push(...(await planReverse(subject, posts, Math.min(settings.reverse, slots), settings, input.meter)));
      } catch (e) {
        warnings.push(`Không gợi ý được link vào: ${messageOf(e)}`);
      }
    }
  }

  return { proposals, warnings };
}

async function planReverse(
  subject: LoadedPost,
  posts: LoadedPost[],
  count: number,
  settings: InternalLinkSettings,
  meter?: Meter,
): Promise<LinkProposal[]> {
  const html = htmlOf(subject.content);
  const graph = buildGraph(posts);
  const linking = [...(graph.incoming.get(subject.slug) ?? [])];
  const skip = new Set([subject.slug, ...posts.filter((p) => linking.includes(p.id)).map((p) => p.slug)]);
  const bySlug = new Map(posts.map((p) => [p.slug, p]));

  const candidates = (
    await findRelated({ text: embeddingText({ title: subject.title, excerpt: subject.excerpt, html }), exclude: [...skip], limit: count + 2, meter })
  ).filter((r) => r.score >= settings.minScore && bySlug.has(r.post.slug));

  const target = { slug: subject.slug, title: subject.title, excerpt: subject.excerpt, html };
  const href = postHref(subject.slug);
  // Mỗi bài nguồn một lần gọi AI, chạy song song; giữ theo thứ tự giống nhất
  const picked = await Promise.all(
    candidates.map(async ({ post, score }) => {
      const source = bySlug.get(post.slug)!;
      const [hit] = await chooseAnchors({
        title: source.title,
        paragraphs: serverParagraphs(source.content),
        related: [{ post: target, score }],
        max: 1,
        meter,
      }).catch(() => []);
      if (!hit) return null;
      const proposal: LinkProposal = {
        kind: "reverse",
        sourceId: source.id,
        sourceTitle: source.title,
        href,
        targetTitle: subject.title,
        anchor: hit.anchor,
        context: contextOf(source.content, hit.anchor),
        score,
        reason: hit.reason,
      };
      return proposal;
    }),
  );
  return picked.filter((p): p is LinkProposal => p !== null).slice(0, count);
}

/** Chỉ link tới trang chủ hoặc một bài viết; anchor phải là chữ thường, không có thẻ. */
const SAFE_HREF = /^\/(?:bai-viet\/[a-z0-9-]+)?$/;

/**
 * Chèn các link đã duyệt vào bài nguồn. Bỏ link không hợp lệ, link tới bài không
 * còn và link bài nguồn đã có. Trả về số link thực sự chèn được.
 */
export async function applyProposals(
  proposals: Pick<LinkProposal, "sourceId" | "href" | "anchor">[],
  userId: string | null,
): Promise<{ applied: number; changedPosts: number }> {
  const valid = proposals.filter(
    (p) => typeof p.sourceId === "string" && SAFE_HREF.test(p.href) && p.anchor.trim().length >= 2 && !/[<>]/.test(p.anchor),
  );
  if (!valid.length) return { applied: 0, changedPosts: 0 };

  const { post } = schema;
  const slugs = [...new Set(valid.map((p) => slugOfPath(p.href)).filter((s): s is string => Boolean(s)))];
  const live = new Set(
    slugs.length ? (await db.select({ slug: post.slug }).from(post).where(inArray(post.slug, slugs))).map((r) => r.slug) : [],
  );

  const bySource = new Map<string, { anchor: string; href: string }[]>();
  for (const p of valid) {
    const slug = slugOfPath(p.href);
    if (slug && !live.has(slug)) continue;
    if (!bySource.has(p.sourceId)) bySource.set(p.sourceId, []);
    bySource.get(p.sourceId)!.push({ anchor: p.anchor.trim(), href: p.href });
  }

  let applied = 0;
  let changedPosts = 0;
  let published = false;
  for (const [sourceId, anchors] of bySource) {
    const [row] = await db
      .select({ content: post.content, status: post.status, slug: post.slug })
      .from(post)
      .where(eq(post.id, sourceId));
    if (!row) continue;
    const existing = new Set(internalAnchors(row.content).map((a) => a.path));
    const fresh = anchors.filter((a) => !existing.has(a.href));
    const result = applyAnchors(row.content, fresh);
    if (!result.applied) continue;
    const content = result.content.map((block) =>
      block.type === "text" ? { ...block, html: sanitizeRichText(block.html) } : block,
    );
    await db.update(post).set({ content, updatedAt: new Date(), updatedBy: userId }).where(eq(post.id, sourceId));
    applied += result.applied;
    changedPosts++;
    if (row.status === "published") published = true;
  }

  if (changedPosts) refresh(published);
  return { applied, changedPosts };
}

/** Ghi lại lúc vừa chạy gắn link cho bài (không đổi "cập nhật lúc" của bài). */
export async function markLinked(postId: string) {
  await db.update(schema.post).set({ linkedAt: new Date() }).where(eq(schema.post.id, postId));
}

/** Gợi ý rồi áp dụng tất cả luôn — dùng cho hàng đợi và tự gắn sau khi AI viết. */
export async function runPostLinks(input: {
  postId: string;
  keyword?: string;
  settings?: InternalLinkSettings;
  meter?: Meter;
  userId: string | null;
}): Promise<RunResult> {
  const { proposals, warnings } = await planPostLinks(input);
  const byKind: Record<LinkKind, number> = { homepage: 0, self: 0, related: 0, reverse: 0 };
  let applied = 0;
  // Áp dụng từng link để đếm đúng theo loại (một bài nguồn có thể có nhiều link)
  for (const proposal of proposals) {
    const result = await applyProposals([proposal], input.userId);
    if (result.applied) {
      applied += result.applied;
      byKind[proposal.kind] += result.applied;
    }
  }
  await markLinked(input.postId);
  return { applied, byKind, warnings };
}

const LINK = /<a\b([^>]*)>([\s\S]*?)<\/a\s*>/gi;
const HREF = /\bhref\s*=\s*"([^"]*)"/i;

/**
 * Gỡ link (giữ lại chữ) trong bài `postId`: link trỏ tới `path`, hoặc mọi link
 * nội bộ khi `path` là null. Link ra ngoài site giữ nguyên. Trả về số link đã gỡ.
 */
export async function removeLinks(postId: string, path: string | null, userId: string): Promise<number> {
  const { post } = schema;
  const [row] = await db.select({ content: post.content, status: post.status }).from(post).where(eq(post.id, postId));
  if (!row) return 0;
  let removed = 0;
  const content = row.content.map((block) => {
    if (block.type !== "text") return block;
    const html = block.html.replace(LINK, (whole, attrs: string, inner: string) => {
      const href = HREF.exec(attrs)?.[1];
      const target = href ? internalPath(href) : null;
      if (!target || (path !== null && target !== path)) return whole;
      removed++;
      return inner;
    });
    return { ...block, html };
  });
  if (!removed) return 0;
  await db.update(post).set({ content, updatedAt: new Date(), updatedBy: userId }).where(eq(post.id, postId));
  refresh(row.status === "published");
  return removed;
}

function refresh(published: boolean) {
  try {
    revalidatePath("/admin/posts");
    revalidatePath("/admin/internal-links");
    if (published) revalidateTag(POSTS_TAG, { expire: 0 });
  } catch (e) {
    console.warn("[internal-links] revalidate", e);
  }
}
