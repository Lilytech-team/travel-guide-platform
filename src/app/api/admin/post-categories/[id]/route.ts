import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { authorize } from "@/lib/admin/auth";
import type { AdminT } from "@/lib/admin/i18n";
import { getAdminT } from "@/lib/admin/i18n/server";
import { POSTS_TAG } from "@/lib/posts/public";
import { deletePostCategory, updatePostCategory } from "@/lib/posts/store";
import { readPostCategory } from "../validate";

const notFound = (t: AdminT) => NextResponse.json({ error: t("Chuyên mục không còn tồn tại.") }, { status: 404 });

export async function PUT(request: Request, ctx: RouteContext<"/api/admin/post-categories/[id]">) {
  const guard = await authorize("post.update_all");
  if ("error" in guard) return guard.error;
  const t = await getAdminT();

  const { id } = await ctx.params;
  const result = await readPostCategory(request, t, id);
  if ("error" in result) return result.error;

  if (!(await updatePostCategory(id, result.category))) return notFound(t);
  revalidatePath("/admin/post-categories");
  revalidateTag(POSTS_TAG, { expire: 0 });
  return NextResponse.json({ id, ...result.category });
}

export async function DELETE(_request: Request, ctx: RouteContext<"/api/admin/post-categories/[id]">) {
  const guard = await authorize("post.delete");
  if ("error" in guard) return guard.error;
  const t = await getAdminT();

  const { id } = await ctx.params;
  if (!(await deletePostCategory(id))) return notFound(t);
  revalidatePath("/admin/post-categories");
  revalidateTag(POSTS_TAG, { expire: 0 });
  return NextResponse.json({ ok: true });
}
