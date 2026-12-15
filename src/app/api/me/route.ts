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
import { saveUpload } from "@/lib/storage";

const fail = (message: string, status = 400) => NextResponse.json({ error: message }, { status });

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
  const session = await getViewer();
  if (!session) return fail("Please sign in.", 401);

  const form = await request.formData().catch(() => null);
  if (!form) return fail("Invalid data.");
  const name = String(form.get("name") ?? "").trim();
  const country = String(form.get("country") ?? "");
  if (!name) return fail("Please enter your full name.");
  if (name.length > 80) return fail("Full name can be at most 80 characters.");
  if (!COUNTRIES.includes(country)) return fail("Please choose a country.");

  let image = form.get("removeAvatar") === "1" ? null : session.user.image;
  const file = form.get("avatar");
  if (file instanceof File && file.size > 0) {
    const extension = AVATAR_TYPES[file.type];
    if (!extension) return fail(`Unsupported image format: ${file.type || "unknown"}.`, 415);
    if (file.size > MAX_AVATAR_BYTES) return fail("Image is too large (max 5 MB).", 413);
    try {
      image = await saveUpload(`${randomUUID()}${extension}`, await file.arrayBuffer(), file.type);
    } catch (error) {
      console.error(error);
      return fail("Could not save the image. Please try again.", 502);
    }
  }

  // Qua Better Auth để cookie phiên (bản sao 5 phút) cập nhật tên/ảnh mới ngay
  await auth.api.updateUser({ body: { name, country, image }, headers: await headers() });
  revalidateTag(COMMENTS_TAG, { expire: 0 });
  revalidatePath("/admin/users", "layout");
  return NextResponse.json({ name, country, image });
}

/** Người dùng tự xóa tài khoản; đánh giá của họ bị xóa theo. Nhân viên không tự xóa được. */
export async function DELETE() {
  const session = await getViewer();
  if (!session) return fail("Please sign in.", 401);
  if (session.user.role !== "user") {
    return fail("Staff accounts can only be deleted by an administrator.", 403);
  }

  // Đăng xuất trước để xóa cookie phiên, rồi mới xóa tài khoản (phiên, đánh giá xóa theo)
  await auth.api.signOut({ headers: await headers() });
  await db.delete(schema.user).where(eq(schema.user.id, session.user.id));
  revalidateTag(COMMENTS_TAG, { expire: 0 });
  revalidatePath("/admin/users", "layout");
  return NextResponse.json({ ok: true });
}
