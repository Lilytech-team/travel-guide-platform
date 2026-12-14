import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { authorize } from "@/lib/admin/auth";
import { getAdminT } from "@/lib/admin/i18n/server";
import { POSTS_TAG } from "@/lib/posts/public";
import { reviewPost } from "@/lib/posts/store";
import { MAX_REVIEW_NOTE } from "@/lib/posts/types";

/** Duyệt bài đang chờ: `{ approved: true }` xuất bản, `{ approved: false, note }` trả về cho tác giả. */
export async function POST(request: Request, ctx: RouteContext<"/api/admin/posts/[id]/review">) {
  const guard = await authorize("post.approve");
  if ("error" in guard) return guard.error;
  const t = await getAdminT();

  const body = (await request.json().catch(() => null)) as { approved?: unknown; note?: unknown } | null;
  if (typeof body?.approved !== "boolean") return NextResponse.json({ error: t("Dữ liệu không hợp lệ.") }, { status: 400 });
  const note = typeof body.note === "string" ? body.note.trim().slice(0, MAX_REVIEW_NOTE) : "";
  if (!body.approved && !note) return NextResponse.json({ error: t("Hãy ghi lý do từ chối.") }, { status: 400 });

  const { id } = await ctx.params;
  if (!(await reviewPost(id, body.approved, note, guard.session.user.id))) {
    return NextResponse.json({ error: t("Bài viết không còn ở trạng thái chờ duyệt.") }, { status: 409 });
  }
  revalidatePath("/admin/posts");
  revalidateTag(POSTS_TAG, { expire: 0 });
  return NextResponse.json({ id });
}
