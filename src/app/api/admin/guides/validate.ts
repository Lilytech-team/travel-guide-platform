import { NextResponse } from "next/server";
import type { AdminT } from "@/lib/admin/i18n";
import { checkGuide } from "@/lib/guides/check";
import { guideSlugTaken } from "@/lib/guides/store";
import type { GuideInput } from "@/lib/guides/types";

/** Đổi dữ liệu modal gửi lên thành hồ sơ hướng dẫn viên, hoặc thành lỗi để modal hiển thị. */
export async function readGuide(
  request: Request,
  t: AdminT,
  currentId?: string,
): Promise<{ guide: GuideInput } | { error: NextResponse }> {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const fail = (message: string, status = 400) =>
    ({ error: NextResponse.json({ error: message }, { status }) }) as const;
  if (!body) return fail(t("Dữ liệu không hợp lệ."));

  const result = checkGuide(body, t);
  if ("error" in result) return fail(result.error);

  const { slug } = result.guide;
  if (await guideSlugTaken(slug, currentId)) {
    return fail(t("Đường dẫn /guides/{slug} đã được dùng cho hướng dẫn viên khác.", { slug }), 409);
  }
  return result;
}
