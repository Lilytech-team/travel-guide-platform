import { and, asc, count, eq, inArray, ne } from "drizzle-orm";
import { USER_ROLE } from "@/lib/auth/permissions";
import { db, schema } from "@/lib/db";
import type { AccountKind, AccountRow } from "./types";

const { comment, post, user } = schema;

/** Số bình luận của từng người, theo id. */
export async function commentCounts(ids: string[]): Promise<Map<string, number>> {
  if (ids.length === 0) return new Map();
  const rows = await db
    .select({ userId: comment.userId, total: count() })
    .from(comment)
    .where(inArray(comment.userId, ids))
    .groupBy(comment.userId);
  return new Map(rows.map((row) => [row.userId, row.total]));
}

/** Người dùng (vai trò "user") hoặc nhân sự, cũ trước mới sau. */
export async function listAccounts(kind: AccountKind): Promise<AccountRow[]> {
  const rows = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      image: user.image,
      role: user.role,
      country: user.country,
      createdAt: user.createdAt,
    })
    .from(user)
    .where(kind === "user" ? eq(user.role, USER_ROLE) : ne(user.role, USER_ROLE))
    .orderBy(asc(user.createdAt));

  const postCounts = new Map<string, number>();
  if (kind === "staff") {
    const posts = await db
      .select({ authorId: post.authorId, editorId: post.editorId, moderatorId: post.moderatorId })
      .from(post);
    for (const { authorId, editorId, moderatorId } of posts) {
      // Cùng người vừa viết vừa biên tập một bài thì chỉ tính một lần
      for (const id of new Set([authorId, editorId, moderatorId])) {
        if (id) postCounts.set(id, (postCounts.get(id) ?? 0) + 1);
      }
    }
  }

  const comments = kind === "user" ? await commentCounts(rows.map((row) => row.id)) : new Map<string, number>();

  return rows.map((row) => ({
    ...row,
    postCount: postCounts.get(row.id) ?? 0,
    commentCount: comments.get(row.id) ?? 0,
    createdAt: row.createdAt.toISOString(),
  }));
}

/** Vai trò hiện tại, null khi tài khoản không còn. */
export async function roleOf(id: string) {
  const [row] = await db.select({ role: user.role }).from(user).where(eq(user.id, id));
  return row?.role ?? null;
}

/** True khi email đã thuộc tài khoản khác. */
export async function emailTaken(email: string, exceptId?: string) {
  const [row] = await db
    .select({ id: user.id })
    .from(user)
    .where(exceptId ? and(eq(user.email, email), ne(user.id, exceptId)) : eq(user.email, email));
  return Boolean(row);
}

export async function updateProfile(
  id: string,
  profile: { name: string; email: string; country: string | null; image: string | null },
) {
  await db
    .update(user)
    .set({ ...profile, updatedAt: new Date() })
    .where(eq(user.id, id));
}

/**
 * Ghi vai trò thẳng vào DB: plugin admin của Better Auth chỉ biết admin và
 * user, còn vai trò nhân sự nằm trong bảng `role`.
 */
export async function setUserRole(id: string, role: string) {
  await db.update(user).set({ role, updatedAt: new Date() }).where(eq(user.id, id));
}
