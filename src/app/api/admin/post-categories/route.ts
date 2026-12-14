import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { authorize } from "@/lib/admin/auth";
import { getAdminT } from "@/lib/admin/i18n/server";
import { POSTS_TAG } from "@/lib/posts/public";
import { createPostCategory } from "@/lib/posts/store";
import { readPostCategory } from "./validate";

export async function POST(request: Request) {
  const guard = await authorize("post.update_all");
  if ("error" in guard) return guard.error;
  const t = await getAdminT();

  const result = await readPostCategory(request, t);
  if ("error" in result) return result.error;

  const id = await createPostCategory(result.category);
  revalidatePath("/admin/post-categories");
  revalidateTag(POSTS_TAG, { expire: 0 });
  return NextResponse.json({ id, ...result.category }, { status: 201 });
}
