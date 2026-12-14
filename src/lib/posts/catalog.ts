import { eq, inArray } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import type { PostContentBlock } from "@/lib/db/schema";

/** Một bài đã đăng, đủ để tìm bài liên quan và gắn link tới. */
export type PublishedPost = { slug: string; title: string; excerpt: string; html: string };

/** Các bài đã xuất bản trên site, đọc thẳng database để luôn mới nhất. */
export async function getPublishedPosts(): Promise<PublishedPost[]> {
  const { post } = schema;
  const rows = await db
    .select({ slug: post.slug, title: post.title, excerpt: post.excerpt, content: post.content })
    .from(post)
    .where(eq(post.status, "published"));
  return toPosts(rows);
}

/**
 * Các bài có thể làm đích internal link: gồm cả bài nháp và chờ duyệt, không chỉ
 * bài đã xuất bản — để các bài vừa viết trong một đợt link được tới nhau trước
 * khi xuất bản. Chỉ loại bài bị từ chối. Link trỏ tới bài chưa xuất bản sẽ sống
 * ngay khi bài đó được xuất bản.
 */
export async function getLinkablePosts(): Promise<PublishedPost[]> {
  const { post } = schema;
  const rows = await db
    .select({ slug: post.slug, title: post.title, excerpt: post.excerpt, content: post.content })
    .from(post)
    .where(inArray(post.status, ["published", "pending", "draft"]));
  return toPosts(rows);
}

function toPosts(
  rows: { slug: string; title: string; excerpt: string; content: PostContentBlock[] }[],
): PublishedPost[] {
  return rows.map((row) => ({
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    html: row.content.flatMap((block) => (block.type === "text" ? [block.html] : [])).join(""),
  }));
}
