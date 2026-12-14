import { NextResponse } from "next/server";
import type { AdminT } from "@/lib/admin/i18n";
import { knownPostRefs, uniquePostSlug } from "@/lib/posts/store";
import { readContent, str } from "@/lib/posts/content";
import type { PostEn } from "@/lib/i18n/content";
import type { PostInput } from "@/lib/posts/types";
import { isStoredMediaUrl } from "@/lib/storage";

/** Bản tiếng Anh: lọc như bản tiếng Việt; chỉ giữ phần có chữ, không có gì thì null. */
function readEn(raw: unknown): PostEn | null | undefined {
  const body = (raw ?? {}) as Record<string, unknown>;
  const content = readContent(body.content);
  if (!content) return undefined;
  const en: PostEn = {
    title: str(body.title, 300),
    excerpt: str(body.excerpt, 1000),
    coverAlt: str(body.coverAlt, 300),
    content,
  };
  const filled = Object.entries(en).filter(([, value]) => value.length > 0);
  return filled.length ? Object.fromEntries(filled) : null;
}

/**
 * Đổi dữ liệu form gửi lên thành bài viết, hoặc thành lỗi để form hiển thị.
 * Slug luôn được chốt ở đây nên hai bài không bao giờ trùng địa chỉ.
 */
export async function readPost(
  request: Request,
  t: AdminT,
  currentId?: string,
): Promise<{ post: PostInput } | { error: NextResponse }> {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const fail = (message: string) => ({ error: NextResponse.json({ error: message }, { status: 400 }) }) as const;
  if (!body) return fail(t("Dữ liệu không hợp lệ."));

  const title = str(body.title, 300);
  if (!title) return fail(t("Bài viết cần có tiêu đề."));

  const publishedAt = str(body.publishedAt, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(publishedAt) || Number.isNaN(Date.parse(publishedAt))) {
    return fail(t("Ngày đăng không hợp lệ."));
  }

  const cover = str(body.cover, 1000) || null;
  if (cover && !isStoredMediaUrl(cover)) return fail(t("Ảnh bìa cần được tải lên từ trang quản trị."));

  const content = readContent(body.content);
  if (!content) return fail(t("Thân bài quá dài, hoặc có ảnh/video không được tải lên từ trang quản trị."));

  const en = readEn(body.en);
  if (en === undefined)
    return fail(t("Thân bài tiếng Anh quá dài, hoặc có ảnh/video không được tải lên từ trang quản trị."));

  const known = await knownPostRefs();
  const person = (value: unknown) => {
    const id = str(value);
    return known.people.has(id) ? id : null;
  };
  const categoryId = str(body.categoryId);

  return {
    post: {
      title,
      slug: await uniquePostSlug(str(body.slug, 200) || title, currentId),
      categoryId: known.categories.has(categoryId) ? categoryId : null,
      // "rejected" chỉ đặt qua API duyệt bài
      status: body.status === "published" || body.status === "pending" ? body.status : "draft",
      publishedAt,
      cover,
      coverAlt: str(body.coverAlt, 300),
      coverPrompt: str(body.coverPrompt, 2000),
      excerpt: str(body.excerpt, 1000),
      content,
      authorId: person(body.authorId),
      editorId: person(body.editorId),
      moderatorId: person(body.moderatorId),
      en,
    },
  };
}

/** Lưu bài ở trạng thái đã đăng mà vai trò không có quyền "Xuất bản bài viết". */
export function publishDenied(t: AdminT) {
  return NextResponse.json(
    { error: t("Tài khoản của bạn không có quyền xuất bản bài viết. Hãy gửi duyệt để người có quyền đăng.") },
    { status: 403 },
  );
}
