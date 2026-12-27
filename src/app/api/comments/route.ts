import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { USER_ROLE } from "@/lib/auth/permissions";
import { getViewer } from "@/lib/auth/viewer";
import { createComment } from "@/lib/comments/store";
import { MAX_COMMENT } from "@/lib/comments/types";
import { db, schema } from "@/lib/db";
import { format, isLocale } from "@/lib/i18n/config";
import { getTexts } from "@/lib/i18n/server";

const fail = (message: string, status = 400) => NextResponse.json({ error: message }, { status });

/** Người dùng (vai trò "user") bình luận dưới một bài đã xuất bản; bình luận chờ duyệt mới hiện. */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  // Lỗi hiện thẳng dưới ô bình luận nên trả theo ngôn ngữ trang khách đang xem
  const { comments: t } = await getTexts(isLocale(body?.locale) ? body.locale : "en");
  const session = await getViewer();
  if (!session) return fail(t.loginPrompt, 401);
  if (session.user.role !== USER_ROLE) return fail(t.staffNotice, 403);

  if (!body || typeof body.post !== "string" || typeof body.content !== "string") return fail(t.sendFailed);
  const content = body.content.trim();
  if (!content) return fail(t.required);
  if (content.length > MAX_COMMENT) return fail(format(t.tooLong, { max: MAX_COMMENT }));

  const { post } = schema;
  const [target] = await db
    .select({ id: post.id })
    .from(post)
    .where(and(eq(post.slug, body.post), eq(post.status, "published")));
  if (!target) return fail(t.sendFailed, 404);

  const id = await createComment(session.user.id, target.id, content);
  revalidatePath("/admin/comments");
  return NextResponse.json({ id }, { status: 201 });
}
