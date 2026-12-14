import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { authorize, sessionCan } from "@/lib/admin/auth";
import { getAdminT } from "@/lib/admin/i18n/server";
import { POSTS_TAG } from "@/lib/posts/public";
import { createPost } from "@/lib/posts/store";
import { publishDenied, readPost } from "./validate";

export async function POST(request: Request) {
  const guard = await authorize("post.create");
  if ("error" in guard) return guard.error;
  const t = await getAdminT();

  const result = await readPost(request, t);
  if ("error" in result) return result.error;
  if (result.post.status === "published" && !sessionCan(guard.session, "post.publish")) return publishDenied(t);

  const id = await createPost(result.post, guard.session.user.id);
  revalidatePath("/admin/posts");
  // Trang công khai phải hiện ngay bản vừa lưu, không phục vụ bản cũ
  revalidateTag(POSTS_TAG, { expire: 0 });
  return NextResponse.json({ id, slug: result.post.slug }, { status: 201 });
}
