import { randomUUID } from "node:crypto";
import { desc, eq, inArray } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import type { ModerationStatus } from "@/lib/moderation";
import type { CommentRow } from "./types";

const { comment, post, user } = schema;

/** Mọi bình luận, mới trước cũ sau. */
export async function listComments(): Promise<CommentRow[]> {
  const rows = await db
    .select({
      id: comment.id,
      content: comment.content,
      status: comment.status,
      hidden: comment.hidden,
      userName: user.name,
      postTitle: post.title,
      postSlug: post.slug,
      createdAt: comment.createdAt,
    })
    .from(comment)
    .innerJoin(user, eq(comment.userId, user.id))
    .innerJoin(post, eq(comment.postId, post.id))
    .orderBy(desc(comment.createdAt));
  return rows.map((row) => ({ ...row, createdAt: row.createdAt.toISOString() }));
}

/** Bình luận mới, chờ duyệt. */
export async function createComment(userId: string, postId: string, content: string) {
  const id = randomUUID();
  await db.insert(comment).values({ id, userId, postId, content });
  return id;
}

/** Số bình luận đã đổi. */
export async function updateComments(ids: string[], change: { status: ModerationStatus } | { hidden: boolean }) {
  const rows = await db
    .update(comment)
    .set({ ...change, updatedAt: new Date() })
    .where(inArray(comment.id, ids))
    .returning({ id: comment.id });
  return rows.length;
}

/** Số bình luận đã xóa. */
export async function deleteComments(ids: string[]) {
  const rows = await db.delete(comment).where(inArray(comment.id, ids)).returning({ id: comment.id });
  return rows.length;
}
