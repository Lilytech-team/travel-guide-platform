import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { authorize, sessionCan } from "@/lib/admin/auth";
import type { AdminT } from "@/lib/admin/i18n";
import { getAdminT } from "@/lib/admin/i18n/server";
import { POSTS_TAG } from "@/lib/posts/public";
import { deletePosts, getPost, updatePost } from "@/lib/posts/store";
import { publishDenied, readPost } from "../validate";

const notFound = (t: AdminT) => NextResponse.json({ error: t("Bài viết không còn tồn tại.") }, { status: 404 });

export async function PUT(request: Request, ctx: RouteContext<"/api/admin/posts/[id]">) {
  const guard = await authorize(["post.update_own", "post.update_all"]);
  if ("error" in guard) return guard.error;
  const t = await getAdminT();

  const { id } = await ctx.params;
  const current = await getPost(id);
  if (!current) return notFound(t);
  if (current.authorId !== guard.session.user.id && !sessionCan(guard.session, "post.update_all")) {
    return NextResponse.json({ error: t("Bạn chỉ được sửa bài viết do mình đứng tên tác giả.") }, { status: 403 });
  }
  const result = await readPost(request, t, id);
  if ("error" in result) return result.error;
  // Bài đang hiện trên site thì sửa cũng là đăng lại, nên cần quyền xuất bản
  const live = current.status === "published" || result.post.status === "published";
  if (live && !sessionCan(guard.session, "post.publish")) return publishDenied(t);
  // Sửa bài bị từ chối mà chưa gửi lại thì vẫn giữ trạng thái và lý do để tác giả xem
  if (current.status === "rejected" && result.post.status === "draft") result.post.status = "rejected";

  if (!(await updatePost(id, result.post, guard.session.user.id))) return notFound(t);
  revalidatePath("/admin/posts");
  // Trang công khai phải hiện ngay bản vừa lưu, không phục vụ bản cũ
  revalidateTag(POSTS_TAG, { expire: 0 });
  return NextResponse.json({ id, slug: result.post.slug });
}

export async function DELETE(_request: Request, ctx: RouteContext<"/api/admin/posts/[id]">) {
  const guard = await authorize("post.delete");
  if ("error" in guard) return guard.error;
  const t = await getAdminT();

  const { id } = await ctx.params;
  if (!(await deletePosts([id]))) return notFound(t);
  revalidatePath("/admin/posts");
  revalidateTag(POSTS_TAG, { expire: 0 });
  return NextResponse.json({ ok: true });
}
