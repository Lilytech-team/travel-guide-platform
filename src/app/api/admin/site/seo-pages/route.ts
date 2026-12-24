import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { authorize } from "@/lib/admin/auth";
import { getAdminT } from "@/lib/admin/i18n/server";
import { normalizeSeoPath, parseSeoPages, seoPagesError } from "@/lib/site/seo-pages";
import { saveSeoPages, SITE_TAG } from "@/lib/site/store";

/** Lưu toàn bộ danh sách SEO riêng của từng đường dẫn. */
export async function PUT(request: Request) {
  const t = await getAdminT();
  const guard = await authorize("site.seo");
  if ("error" in guard) return guard.error;

  const body = await request.json().catch(() => null);
  if (!Array.isArray(body?.items)) return NextResponse.json({ error: t("Dữ liệu không hợp lệ.") }, { status: 400 });
  // parseSeoPages bỏ mục sai đường dẫn; ở đây phải báo lỗi để không mất dữ liệu người dùng vừa nhập
  if (body.items.some((item: { path?: unknown } | null) => typeof item?.path !== "string" || !normalizeSeoPath(item.path))) {
    return NextResponse.json({ error: t("Đường dẫn phải bắt đầu bằng /.") }, { status: 400 });
  }
  const items = parseSeoPages(body.items);
  const error = seoPagesError(items);
  if (error) return NextResponse.json({ error: t(error) }, { status: 400 });

  await saveSeoPages(items, guard.session.user.id);
  revalidateTag(SITE_TAG, { expire: 0 });
  revalidatePath("/", "layout");
  return NextResponse.json({ items });
}
