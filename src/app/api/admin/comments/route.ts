import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { authorize } from "@/lib/admin/auth";
import { getAdminT } from "@/lib/admin/i18n/server";
import { COMMENTS_TAG } from "@/lib/comments/public";
import { deleteComments, updateComments } from "@/lib/comments/store";
import { readStatusChange } from "@/lib/moderation";

const fail = (message: string, status = 400) => NextResponse.json({ error: message }, { status });

const readIds = (body: unknown) => {
  const ids = (body as { ids?: unknown } | null)?.ids;
  return Array.isArray(ids) ? ids.filter((id): id is string => typeof id === "string").slice(0, 500) : [];
};

const revalidate = () => {
  revalidatePath("/admin/comments");
  revalidateTag(COMMENTS_TAG, { expire: 0 });
};

/**
 * Kiểm duyệt nhiều bình luận: `{ ids, status: "approved" | "rejected" }` cần
 * quyền duyệt, `{ ids, hidden }` cần quyền ẩn.
 */
export async function PATCH(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const hiding = typeof body?.hidden === "boolean";

  const guard = await authorize(hiding ? "comment.hide" : "comment.approve");
  if ("error" in guard) return guard.error;
  const t = await getAdminT();

  let updated: number;
  if (hiding) {
    const ids = readIds(body);
    if (!ids.length) return fail(t("Chưa chọn mục nào."));
    updated = await updateComments(ids, { hidden: body!.hidden as boolean });
  } else {
    const change = readStatusChange(body);
    if (typeof change === "string") return fail(t(change));
    updated = await updateComments(change.ids, { status: change.status });
  }
  if (!updated) return fail(t("Bình luận không còn tồn tại."), 404);
  revalidate();
  return NextResponse.json({ updated });
}

/** Xóa các bình luận đã chọn: `{ ids }`. */
export async function DELETE(request: Request) {
  const guard = await authorize("comment.delete");
  if ("error" in guard) return guard.error;
  const t = await getAdminT();

  const ids = readIds(await request.json().catch(() => null));
  if (!ids.length) return fail(t("Chưa chọn bình luận nào."));
  const deleted = await deleteComments(ids);
  if (!deleted) return fail(t("Bình luận không còn tồn tại."), 404);
  revalidate();
  return NextResponse.json({ deleted });
}
