import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { authorize } from "@/lib/admin/auth";
import { getAdminT } from "@/lib/admin/i18n/server";
import { UPLOAD_PERMISSIONS } from "@/lib/auth/permission-catalog";
import { MAX_VIDEO_BYTES, VIDEO_TYPES } from "@/lib/posts/video";
import { saveUpload } from "@/lib/storage";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_SVG_BYTES = 2 * 1024 * 1024;

// Ảnh, SVG (logo) và video mp4/webm, theo đuôi file sẽ lưu
const ALLOWED: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/avif": ".avif",
  "image/gif": ".gif",
  "image/svg+xml": ".svg",
  ...VIDEO_TYPES,
};

// SVG mở thẳng cùng domain có thể chạy script: từ chối file có script, sự kiện on*, liên kết javascript:,
// nhúng HTML hoặc khai báo entity. Route /uploads còn gắn CSP chặn script cho file .svg.
const UNSAFE_SVG = /<script|<foreignObject|<iframe|<embed|<object|<!ENTITY|\son[a-z]+\s*=|javascript:/i;

function isSafeSvg(buffer: ArrayBuffer) {
  const text = new TextDecoder().decode(buffer);
  return /<svg[\s>]/i.test(text) && !UNSAFE_SVG.test(text);
}

export async function POST(request: Request) {
  const guard = await authorize(UPLOAD_PERMISSIONS);
  if ("error" in guard) return guard.error;
  const t = await getAdminT();

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: t("Thiếu tệp tải lên.") }, { status: 400 });
  }

  const extension = ALLOWED[file.type];
  if (!extension) {
    return NextResponse.json(
      { error: t("Định dạng không được hỗ trợ: {type}.", { type: file.type || t("không rõ") }) },
      { status: 415 },
    );
  }
  const video = file.type in VIDEO_TYPES;
  const svg = extension === ".svg";
  const [maxBytes, tooLarge] = video
    ? [MAX_VIDEO_BYTES, t("Video quá lớn (tối đa 50MB).")]
    : svg
      ? [MAX_SVG_BYTES, t("File SVG quá lớn (tối đa 2MB).")]
      : [MAX_IMAGE_BYTES, t("Ảnh quá lớn (tối đa 5MB).")];
  if (file.size > maxBytes) return NextResponse.json({ error: tooLarge }, { status: 413 });

  const buffer = await file.arrayBuffer();
  if (svg && !isSafeSvg(buffer)) {
    return NextResponse.json({ error: t("File SVG không hợp lệ hoặc chứa mã script.") }, { status: 415 });
  }

  // Tên ngẫu nhiên: không lộ tên file gốc và tải lại không ghi đè ảnh đang dùng
  const name = `${randomUUID()}${extension}`;
  try {
    const url = await saveUpload(name, buffer, file.type);
    return NextResponse.json({ url });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: t("Không lưu được tệp. Vui lòng thử lại.") }, { status: 502 });
  }
}
