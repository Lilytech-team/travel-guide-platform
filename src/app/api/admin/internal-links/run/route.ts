import { NextResponse } from "next/server";
import { authorize } from "@/lib/admin/auth";
import { adminMessage } from "@/lib/admin/i18n";
import { getAdminT } from "@/lib/admin/i18n/server";
import { addCost, NO_COST, type Cost, type Usage } from "@/lib/ai/pricing";
import { runPostLinks } from "@/lib/internal-links/engine";

/**
 * Gắn link cho một bài và lưu luôn, không qua bước duyệt. Trang quản trị gọi lần
 * lượt từng bài (hàng đợi ở trình duyệt) để mỗi request ngắn và xem được tiến độ.
 */
export async function POST(request: Request) {
  const guard = await authorize("link.run");
  if ("error" in guard) return guard.error;
  const t = await getAdminT();

  const body = (await request.json().catch(() => null)) as { postId?: unknown } | null;
  const postId = typeof body?.postId === "string" ? body.postId : "";
  if (!postId) return NextResponse.json({ error: t("Chưa chọn bài viết.") }, { status: 400 });

  let cost: Cost = NO_COST;
  const meter = { add: (u: Usage) => (cost = addCost(cost, u)) };
  try {
    const result = await runPostLinks({ postId, meter, userId: guard.session.user.id });
    return NextResponse.json({ ...result, warnings: result.warnings.map((w) => adminMessage(t, w)), cost });
  } catch (e) {
    const message = e instanceof Error ? t(e.message) : t("AI đang bận, vui lòng thử lại.");
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
