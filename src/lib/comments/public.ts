import { and, asc, eq } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db, schema } from "@/lib/db";
import type { PublicComment } from "./types";

/** Tag của bình luận hiển thị ngoài site; xóa sau khi quản trị viên duyệt, ẩn hoặc xóa. */
export const COMMENTS_TAG = "comments";

/** Bình luận đã duyệt và không bị ẩn của một bài, cũ trước mới sau như một cuộc trò chuyện. */
export async function listPostComments(postSlug: string): Promise<PublicComment[]> {
  "use cache";
  cacheTag(COMMENTS_TAG);
  cacheLife("max");

  const { comment, post, user } = schema;
  const rows = await db
    .select({
      id: comment.id,
      author: user.name,
      image: user.image,
      content: comment.content,
      createdAt: comment.createdAt,
    })
    .from(comment)
    .innerJoin(user, eq(comment.userId, user.id))
    .innerJoin(post, eq(comment.postId, post.id))
    .where(and(eq(post.slug, postSlug), eq(comment.status, "approved"), eq(comment.hidden, false)))
    .orderBy(asc(comment.createdAt));
  return rows.map((row) => ({ ...row, createdAt: row.createdAt.toISOString() }));
}
