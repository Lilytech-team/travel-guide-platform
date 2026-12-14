import { inArray } from "drizzle-orm";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { authorize } from "@/lib/admin/auth";
import { getAdminT } from "@/lib/admin/i18n/server";
import { db, schema } from "@/lib/db";
import { MAX_FEATURED_POSTS, saveFeaturedPostIds } from "@/lib/posts/featured";
import { POSTS_TAG } from "@/lib/posts/public";

/** Lưu danh sách "Bài viết nổi bật": `{ postIds: string[] }` theo thứ tự hiển thị. */
export async function PUT(request: Request) {
  const guard = await authorize("site.pages");
  if ("error" in guard) return guard.error;
  const t = await getAdminT();

  const body = await request.json().catch(() => null);
  const raw: unknown = body?.postIds;
  if (!Array.isArray(raw) || !raw.every((id) => typeof id === "string")) {
    return NextResponse.json({ error: t("Dữ liệu không hợp lệ.") }, { status: 400 });
  }
  const postIds = [...new Set(raw as string[])];
  if (postIds.length > MAX_FEATURED_POSTS) {
    return NextResponse.json({ error: t("Chỉ chọn được tối đa {n} bài.", { n: MAX_FEATURED_POSTS }) }, { status: 400 });
  }
  if (postIds.length) {
    const { post } = schema;
    const found = await db.select({ id: post.id }).from(post).where(inArray(post.id, postIds));
    if (found.length !== postIds.length) {
      return NextResponse.json({ error: t("Có bài viết không còn tồn tại. Hãy tải lại trang.") }, { status: 400 });
    }
  }

  await saveFeaturedPostIds(postIds, guard.session.user.id);
  revalidateTag(POSTS_TAG, { expire: 0 });
  revalidatePath("/admin/featured-posts");
  return NextResponse.json({ postIds });
}
