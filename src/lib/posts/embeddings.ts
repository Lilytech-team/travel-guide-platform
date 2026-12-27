import { createHash } from "node:crypto";
import { notInArray } from "drizzle-orm";
import { EMBEDDING_MODEL, embed, type Meter } from "@/lib/ai/openai";
import { db, schema } from "@/lib/db";
import { getLinkablePosts, type PublishedPost } from "./catalog";
import { htmlHeadings, htmlToPlainText } from "./html";

/*
 * Tìm bài liên quan để gắn internal link. Mỗi bài có một vector (tiêu đề, tóm
 * tắt, các mục và phần đầu thân bài) lưu ở bảng `post_embedding`. Vài trăm
 * vector so sánh ngay trong Node chưa tới một mili giây, nên không cần vector
 * index phải vận hành và đồng bộ.
 */

/** Đủ phần thân để biết bài nói về gì; phần còn lại là chi tiết. */
const BODY_CHARS = 2_000;
/** Số đầu vào mỗi lần gọi embeddings, thấp hơn nhiều so với giới hạn của API. */
const BATCH = 64;

export type Related = { post: PublishedPost; score: number };

/** Nội dung đem đi embed của một bài, hoặc của bản nháp chưa lưu. */
export function embeddingText(input: { title: string; excerpt?: string; html: string }): string {
  return [
    input.title,
    input.excerpt ?? "",
    htmlHeadings(input.html).join(" · "),
    htmlToPlainText(input.html).slice(0, BODY_CHARS),
  ]
    .filter(Boolean)
    .join("\n");
}

const hashOf = (text: string) => createHash("sha256").update(`${EMBEDDING_MODEL}\n${text}`).digest("hex");

function cosine(a: number[], b: number[]): number {
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  return na && nb ? dot / Math.sqrt(na * nb) : 0;
}

/**
 * Đưa `post_embedding` khớp với các bài trên site: embed bài mới hoặc bài đã
 * đổi nội dung, xoá dòng của bài không còn nữa. Không có gì đổi thì chỉ tốn một
 * câu select, không gọi API.
 */
export async function syncEmbeddings(meter?: Meter): Promise<{ embedded: number; removed: number }> {
  const posts = await getLinkablePosts();
  const rows = await db
    .select({ slug: schema.postEmbedding.slug, hash: schema.postEmbedding.hash })
    .from(schema.postEmbedding);
  const stored = new Map(rows.map((row) => [row.slug, row.hash]));

  const stale = posts
    .map((post) => {
      const text = embeddingText(post);
      return { slug: post.slug, text, hash: hashOf(text) };
    })
    .filter((entry) => stored.get(entry.slug) !== entry.hash);

  for (let i = 0; i < stale.length; i += BATCH) {
    const batch = stale.slice(i, i + BATCH);
    const vectors = await embed(
      batch.map((entry) => entry.text),
      meter,
    );
    const updatedAt = new Date();
    await db.transaction(async (tx) => {
      for (const [j, entry] of batch.entries()) {
        const row = { slug: entry.slug, model: EMBEDDING_MODEL, hash: entry.hash, embedding: vectors[j], updatedAt };
        await tx
          .insert(schema.postEmbedding)
          .values(row)
          .onConflictDoUpdate({ target: schema.postEmbedding.slug, set: row });
      }
    });
  }

  const live = posts.map((post) => post.slug);
  const removed = live.length
    ? await db
        .delete(schema.postEmbedding)
        .where(notInArray(schema.postEmbedding.slug, live))
        .returning({ slug: schema.postEmbedding.slug })
    : [];

  return { embedded: stale.length, removed: removed.length };
}

/** Các bài gần nghĩa nhất với `text`, giống nhất trước. Bỏ qua bài trong `exclude`. */
export async function findRelated({
  text,
  exclude = [],
  limit = 15,
  meter,
}: {
  text: string;
  exclude?: string[];
  limit?: number;
  meter?: Meter;
}): Promise<Related[]> {
  const [[query], rows, posts] = await Promise.all([
    embed([text], meter),
    db
      .select({
        slug: schema.postEmbedding.slug,
        model: schema.postEmbedding.model,
        embedding: schema.postEmbedding.embedding,
      })
      .from(schema.postEmbedding),
    getLinkablePosts(),
  ]);
  const bySlug = new Map(posts.map((post) => [post.slug, post]));
  const skip = new Set(exclude);

  return rows
    .filter((row) => row.model === EMBEDDING_MODEL && !skip.has(row.slug) && bySlug.has(row.slug))
    .map((row) => ({ post: bySlug.get(row.slug)!, score: cosine(query, row.embedding) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

const POST_HREF = /href="(?:https?:\/\/[^/"]+)?\/(?:(?:en|sr)\/)?(?:blog|bai-viet)\/([^"#?/]+)/gi;

/** Slug các bài mà bài này đã link tới, để không gợi ý lại. */
export function linkedSlugs(html: string): string[] {
  return [...new Set([...html.matchAll(POST_HREF)].map((match) => decodeURIComponent(match[1])))];
}
