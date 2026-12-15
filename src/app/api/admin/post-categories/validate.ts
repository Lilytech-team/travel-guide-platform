import { NextResponse } from "next/server";
import type { AdminT } from "@/lib/admin/i18n";
import { categorySlugTaken } from "@/lib/posts/store";
import { MAX_CATEGORY_DESCRIPTION, type PostCategoryInput } from "@/lib/posts/types";
import { toSlug } from "@/lib/slug";

/** Ảnh phải là file đã tải lên hoặc ảnh có sẵn của site. */
const isImagePath = (value: string) => value === "" || /^\/(uploads|images)\/[\w./-]+$/.test(value) || /^https:\/\//.test(value);

/** Đổi dữ liệu modal gửi lên thành chuyên mục, hoặc thành lỗi để modal hiển thị. */
export async function readPostCategory(
  request: Request,
  t: AdminT,
  currentId?: string,
): Promise<{ category: PostCategoryInput } | { error: NextResponse }> {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const fail = (message: string, status = 400) =>
    ({ error: NextResponse.json({ error: message }, { status }) }) as const;
  if (!body) return fail(t("Dữ liệu không hợp lệ."));

  const name = typeof body.name === "string" ? body.name.trim().slice(0, 100) : "";
  if (!name) return fail(t("Chuyên mục cần có tên."));

  const slug = toSlug(typeof body.slug === "string" && body.slug.trim() ? body.slug : name);
  if (!slug) return fail(t("Đường dẫn không hợp lệ."));
  if (await categorySlugTaken(slug, currentId)) {
    return fail(t("Đường dẫn /category/{slug} đã được dùng cho chuyên mục khác.", { slug }), 409);
  }
  const text = (key: string, max: number) => (typeof body[key] === "string" ? body[key].trim().slice(0, max) : "");
  const nameRu = text("nameRu", 100);
  const description = text("description", MAX_CATEGORY_DESCRIPTION);
  const descriptionRu = text("descriptionRu", MAX_CATEGORY_DESCRIPTION);
  const image = text("image", 500);
  if (!isImagePath(image)) return fail(t("Ảnh không hợp lệ."));
  const ru = { ...(nameRu && { name: nameRu }), ...(descriptionRu && { description: descriptionRu }) };
  return { category: { name, slug, description, image, ru: Object.keys(ru).length ? ru : null } };
}
