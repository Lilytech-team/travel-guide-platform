import { NextResponse } from "next/server";
import { authorize } from "@/lib/admin/auth";
import { getAdminT } from "@/lib/admin/i18n/server";
import { exportPosts } from "@/lib/posts/import";
import { siteOrigin } from "@/lib/site/seo";
import { getSiteContent } from "@/lib/site/store";

const MAX_EXPORT = 2000;

/** Dữ liệu các bài được chọn để trình duyệt ghi ra file Excel. */
export async function POST(request: Request) {
  const guard = await authorize("post.view");
  if ("error" in guard) return guard.error;
  const t = await getAdminT();

  const body = (await request.json().catch(() => null)) as { ids?: unknown } | null;
  const ids = Array.isArray(body?.ids)
    ? [...new Set(body.ids.filter((id): id is string => typeof id === "string" && id.length <= 100))]
    : null;
  if (!ids || ids.length === 0) return NextResponse.json({ error: t("Chưa chọn bài viết nào.") }, { status: 400 });
  if (ids.length > MAX_EXPORT) {
    return NextResponse.json({ error: t("Mỗi lần xuất tối đa {n} bài.", { n: MAX_EXPORT }) }, { status: 400 });
  }

  const rows = await exportPosts(ids, siteOrigin(await getSiteContent("seo")), t);
  return NextResponse.json({ rows });
}
