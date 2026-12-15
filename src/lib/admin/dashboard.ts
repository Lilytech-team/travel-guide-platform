import { and, count, desc, eq, gte, isNotNull, sql, sum } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import type { PostStatus } from "@/lib/posts/types";

const { post, postCategory, comment, inquiry, newsletterSubscriber, chatSession } = schema;

export type DashboardData = {
  posts: Record<PostStatus, number>;
  totalViews: number;
  /** Bài đã xuất bản có bản tiếng Anh */
  translated: number;
  pendingComments: number;
  openInquiries: number;
  openChats: number;
  subscribers: number;
  subscribersLast30: number;
  topPosts: { id: string; title: string; slug: string; cover: string | null; category: string; views: number }[];
  latestInquiries: { id: string; name: string; travelDate: string; groupSize: string; handled: boolean; createdAt: string }[];
};

/** Số liệu cho trang Tổng quan của quản trị. */
export async function getDashboardData(): Promise<DashboardData> {
  const monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const [byStatus, totals, translated, pendingComments, openInquiries, openChats, subscribers, subscribersLast30, topPosts, latestInquiries] =
    await Promise.all([
      db.select({ status: post.status, n: count() }).from(post).groupBy(post.status),
      db.select({ views: sum(post.views) }).from(post),
      db.select({ n: count() }).from(post).where(and(eq(post.status, "published"), isNotNull(post.ru))),
      db.select({ n: count() }).from(comment).where(eq(comment.status, "pending")),
      db.select({ n: count() }).from(inquiry).where(eq(inquiry.handled, false)),
      db.select({ n: count() }).from(chatSession).where(eq(chatSession.handled, false)),
      db.select({ n: count() }).from(newsletterSubscriber),
      db.select({ n: count() }).from(newsletterSubscriber).where(gte(newsletterSubscriber.createdAt, monthAgo)),
      db
        .select({
          id: post.id,
          title: post.title,
          slug: post.slug,
          cover: post.cover,
          category: sql<string>`coalesce(${postCategory.name}, '')`,
          views: post.views,
        })
        .from(post)
        .leftJoin(postCategory, eq(post.categoryId, postCategory.id))
        .where(eq(post.status, "published"))
        .orderBy(desc(post.views))
        .limit(5),
      db
        .select({
          id: inquiry.id,
          name: inquiry.name,
          travelDate: inquiry.travelDate,
          groupSize: inquiry.groupSize,
          handled: inquiry.handled,
          createdAt: inquiry.createdAt,
        })
        .from(inquiry)
        .orderBy(desc(inquiry.createdAt))
        .limit(5),
    ]);

  const posts: Record<PostStatus, number> = { published: 0, draft: 0, pending: 0, rejected: 0 };
  for (const row of byStatus) posts[row.status] = row.n;

  return {
    posts,
    totalViews: Number(totals[0]?.views ?? 0),
    translated: translated[0]?.n ?? 0,
    pendingComments: pendingComments[0]?.n ?? 0,
    openInquiries: openInquiries[0]?.n ?? 0,
    openChats: openChats[0]?.n ?? 0,
    subscribers: subscribers[0]?.n ?? 0,
    subscribersLast30: subscribersLast30[0]?.n ?? 0,
    topPosts,
    latestInquiries: latestInquiries.map((row) => ({ ...row, createdAt: row.createdAt.toISOString() })),
  };
}
