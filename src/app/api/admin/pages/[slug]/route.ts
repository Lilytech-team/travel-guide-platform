import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { authorize } from "@/lib/admin/auth";
import { getAdminT } from "@/lib/admin/i18n/server";
import type { PageRu } from "@/lib/i18n/content";
import { PAGES_TAG, saveContentPage } from "@/lib/pages/store";
import { isPageSlug, MAX_PAGE_TITLE } from "@/lib/pages/types";
import { readContent, str } from "@/lib/posts/content";

const fail = (message: string, status = 400) => NextResponse.json({ error: message }, { status });

/** Lưu cả hai bản ngôn ngữ của một trang thông tin: `{ title, content, visible, ru: { title, content } }`. */
export async function PUT(request: Request, ctx: RouteContext<"/api/admin/pages/[slug]">) {
  const { slug } = await ctx.params;
  const t = await getAdminT();
  if (!isPageSlug(slug)) return fail(t("Không có trang này."), 404);

  const guard = await authorize("site.pages");
  if ("error" in guard) return guard.error;

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return fail(t("Dữ liệu không hợp lệ."));
  const title = str(body.title, MAX_PAGE_TITLE);
  if (!title) return fail(t("Hãy nhập tiêu đề trang."));
  const content = readContent(body.content);
  if (!content) return fail(t("Nội dung có ảnh, video không hợp lệ hoặc quá dài."));
  if (!content.length) return fail(t("Hãy nhập nội dung trang."));

  // Bản tiếng Anh: phần nào để trống thì trang /en hiện tiếng Việt
  const rawRu = (body.ru ?? {}) as Record<string, unknown>;
  const enContent = readContent(rawRu.content);
  if (!enContent) return fail(t("Nội dung tiếng Anh có ảnh, video không hợp lệ hoặc quá dài."));
  const ru: PageRu = {};
  const enTitle = str(rawRu.title, MAX_PAGE_TITLE);
  if (enTitle) ru.title = enTitle;
  if (enContent.length) ru.content = enContent;

  await saveContentPage(
    slug,
    { title, content, visible: body.visible !== false, ru: Object.keys(ru).length ? ru : null },
    guard.session.user.id,
  );
  revalidateTag(PAGES_TAG, { expire: 0 });
  // Tiêu đề trang hiện ở footer của mọi trang công khai
  revalidatePath("/", "layout");
  return NextResponse.json({ slug });
}
