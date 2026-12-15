import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { USER_ROLE } from "@/lib/auth/permissions";
import { getViewer } from "@/lib/auth/viewer";
import { createComment } from "@/lib/comments/store";
import { MAX_COMMENT } from "@/lib/comments/types";
import { db, schema } from "@/lib/db";

const fail = (message: string, status = 400) => NextResponse.json({ error: message }, { status });

/** Người dùng (vai trò "user") bình luận dưới một bài đã xuất bản; bình luận chờ duyệt mới hiện. */
export async function POST(request: Request) {
  const session = await getViewer();
  if (!session) return fail("Please sign in to comment.", 401);
  if (session.user.role !== USER_ROLE) return fail("Staff accounts cannot comment.", 403);

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body.post !== "string" || typeof body.content !== "string") return fail("Invalid data.");
  const content = body.content.trim();
  if (!content) return fail("Please enter a comment.");
  if (content.length > MAX_COMMENT) return fail(`Comments can be at most ${MAX_COMMENT} characters.`);

  const { post } = schema;
  const [target] = await db
    .select({ id: post.id })
    .from(post)
    .where(and(eq(post.slug, body.post), eq(post.status, "published")));
  if (!target) return fail("Post not found.", 404);

  const id = await createComment(session.user.id, target.id, content);
  revalidatePath("/admin/comments");
  return NextResponse.json({ id }, { status: 201 });
}
