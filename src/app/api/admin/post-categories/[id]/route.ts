import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { authorize } from "@/lib/admin/auth";
import { POSTS_TAG } from "@/lib/posts/public";
import { deletePostCategory, updatePostCategory } from "@/lib/posts/store";
import { readPostCategory } from "../validate";

const notFound = () => NextResponse.json({ error: "Chuyên mục không còn tồn tại." }, { status: 404 });

export async function PUT(request: Request, ctx: RouteContext<"/api/admin/post-categories/[id]">) {
  const guard = await authorize("post.update_all");
  if ("error" in guard) return guard.error;

  const { id } = await ctx.params;
  const result = await readPostCategory(request, id);
  if ("error" in result) return result.error;

  if (!(await updatePostCategory(id, result.category))) return notFound();
  revalidatePath("/admin/post-categories");
  revalidateTag(POSTS_TAG, { expire: 0 });
  return NextResponse.json({ id, ...result.category });
}

export async function DELETE(_request: Request, ctx: RouteContext<"/api/admin/post-categories/[id]">) {
  const guard = await authorize("post.delete");
  if ("error" in guard) return guard.error;

  const { id } = await ctx.params;
  if (!(await deletePostCategory(id))) return notFound();
  revalidatePath("/admin/post-categories");
  revalidateTag(POSTS_TAG, { expire: 0 });
  return NextResponse.json({ ok: true });
}
