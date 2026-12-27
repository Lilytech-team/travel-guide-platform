import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { revalidatePath, revalidateTag } from "next/cache";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { COUNTRIES } from "@/data/countries";
import { auth } from "@/lib/auth";
import { getViewer } from "@/lib/auth/viewer";
import { COMMENTS_TAG } from "@/lib/comments/public";
import { db, schema } from "@/lib/db";
import { format, isLocale } from "@/lib/i18n/config";
import { getTexts } from "@/lib/i18n/server";
import { saveUpload } from "@/lib/storage";

const fail = (message: string, status = 400) => NextResponse.json({ error: message }, { status });

/** Lỗi hiện thẳng trên trang hồ sơ nên trả theo ngôn ngữ khách đang xem. */
const textsOf = (locale: unknown) => getTexts(isLocale(locale) ? locale : "en");

const MAX_AVATAR_BYTES = 5 * 1024 * 1024;

// Ảnh raster, không nhận SVG (có thể chạy script khi phục vụ cùng domain)
const AVATAR_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/avif": ".avif",
  "image/gif": ".gif",
};

/**
 * Lưu hồ sơ của chính mình (multipart): `name`, `country`, ảnh mới ở `avatar`
 * hoặc `removeAvatar=1` để bỏ ảnh. Ảnh chỉ tải lên khi bấm lưu.
 */
export async function PUT(request: Request) {
  const form = await request.formData().catch(() => null);
  const t = await textsOf(form?.get("locale"));
  const session = await getViewer();
  if (!session) return fail(t.profile.loginPrompt, 401);
  if (!form) return fail(t.profile.saveFailed);
  const name = String(form.get("name") ?? "").trim();
  const country = String(form.get("country") ?? "");
  if (!name) return fail(t.common.nameRequired);
  if (name.length > 80) return fail(format(t.chat.nameTooLong, { max: 80 }));
  if (!COUNTRIES.includes(country)) return fail(t.common.countryRequired);

  let image = form.get("removeAvatar") === "1" ? null : session.user.image;
  const file = form.get("avatar");
  if (file instanceof File && file.size > 0) {
    const extension = AVATAR_TYPES[file.type];
    if (!extension) return fail(t.profile.imageType, 415);
    if (file.size > MAX_AVATAR_BYTES) return fail(t.profile.imageSize, 413);
    try {
      image = await saveUpload(`${randomUUID()}${extension}`, await file.arrayBuffer(), file.type);
    } catch (error) {
      console.error(error);
      return fail(t.profile.saveFailed, 502);
    }
  }

  // Qua Better Auth để cookie phiên (bản sao 5 phút) cập nhật tên/ảnh mới ngay
  await auth.api.updateUser({ body: { name, country, image }, headers: await headers() });
  revalidateTag(COMMENTS_TAG, { expire: 0 });
  revalidatePath("/admin/users", "layout");
  return NextResponse.json({ name, country, image });
}

/** Người dùng tự xóa tài khoản; đánh giá của họ bị xóa theo. Nhân viên không tự xóa được. */
export async function DELETE(request: Request) {
  const { profile: t } = await textsOf(new URL(request.url).searchParams.get("locale"));
  const session = await getViewer();
  if (!session) return fail(t.loginPrompt, 401);
  if (session.user.role !== "user") {
    return fail(t.staffDelete, 403);
  }

  // Đăng xuất trước để xóa cookie phiên, rồi mới xóa tài khoản (phiên, đánh giá xóa theo)
  await auth.api.signOut({ headers: await headers() });
  await db.delete(schema.user).where(eq(schema.user.id, session.user.id));
  revalidateTag(COMMENTS_TAG, { expire: 0 });
  revalidatePath("/admin/users", "layout");
  return NextResponse.json({ ok: true });
}
