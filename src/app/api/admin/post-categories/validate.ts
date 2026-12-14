import { NextResponse } from "next/server";
import { categorySlugTaken } from "@/lib/posts/store";
import { MAX_CATEGORY_DESCRIPTION, type PostCategoryInput } from "@/lib/posts/types";
import { toSlug } from "@/lib/slug";

/** Đổi dữ liệu modal gửi lên thành chuyên mục, hoặc thành lỗi để modal hiển thị. */
export async function readPostCategory(
  request: Request,
  currentId?: string,
): Promise<{ category: PostCategoryInput } | { error: NextResponse }> {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const fail = (message: string, status = 400) =>
    ({ error: NextResponse.json({ error: message }, { status }) }) as const;
  if (!body) return fail("Dữ liệu không hợp lệ.");

  const name = typeof body.name === "string" ? body.name.trim().slice(0, 100) : "";
  if (!name) return fail("Chuyên mục cần có tên.");

  const slug = toSlug(typeof body.slug === "string" && body.slug.trim() ? body.slug : name);
  if (!slug) return fail("Đường dẫn không hợp lệ.");
  if (await categorySlugTaken(slug, currentId)) {
    return fail(`Đường dẫn /danh-muc/${slug} đã được dùng cho chuyên mục khác.`, 409);
  }
  const text = (key: string, max: number) => (typeof body[key] === "string" ? body[key].trim().slice(0, max) : "");
  const nameEn = text("nameEn", 100);
  const description = text("description", MAX_CATEGORY_DESCRIPTION);
  const descriptionEn = text("descriptionEn", MAX_CATEGORY_DESCRIPTION);
  const en = { ...(nameEn && { name: nameEn }), ...(descriptionEn && { description: descriptionEn }) };
  return { category: { name, slug, description, en: Object.keys(en).length ? en : null } };
}
