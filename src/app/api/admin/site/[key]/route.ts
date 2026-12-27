import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { authorize } from "@/lib/admin/auth";
import { getAdminT } from "@/lib/admin/i18n/server";
import { isLocale } from "@/lib/i18n/config";
import { saveSiteContent, SITE_TAG } from "@/lib/site/store";
import { isSiteKey } from "@/lib/site/types";
import { readSiteValues } from "@/lib/site/validate";

export async function PUT(request: Request, ctx: RouteContext<"/api/admin/site/[key]">) {
  const { key } = await ctx.params;
  const t = await getAdminT();
  if (!isSiteKey(key)) return NextResponse.json({ error: t("Không có trang cấu hình này.") }, { status: 404 });

  const guard = await authorize(key === "seo" ? "site.seo" : "site.pages");
  if ("error" in guard) return guard.error;

  // ?locale=sr lưu bản tiếng Serbia; không có thì là bản tiếng Anh (bản gốc)
  const param = new URL(request.url).searchParams.get("locale") ?? "en";
  if (!isLocale(param)) return NextResponse.json({ error: t("Ngôn ngữ không hợp lệ.") }, { status: 400 });

  const body = await request.json().catch(() => null);
  const result = readSiteValues(key, body, param, t);
  if ("error" in result) return NextResponse.json({ error: result.error }, { status: 400 });

  await saveSiteContent(key, result.values, guard.session.user.id, param);
  revalidateTag(SITE_TAG, { expire: 0 });
  // SEO nằm ở layout gốc nên mọi trang công khai đều phải dựng lại
  revalidatePath("/", "layout");
  return NextResponse.json({ key });
}
