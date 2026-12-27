import { NextResponse } from "next/server";
import { authorize } from "@/lib/admin/auth";
import { adminMessage } from "@/lib/admin/i18n";
import { getAdminT } from "@/lib/admin/i18n/server";
import { addCost, NO_COST, type Cost, type Usage } from "@/lib/ai/pricing";
import { planPostLinks } from "@/lib/internal-links/engine";

/** Gợi ý link (ra và vào) cho một bài để người dùng duyệt; chưa ghi gì vào bài. */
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
    const { proposals, warnings } = await planPostLinks({ postId, meter });
    return NextResponse.json({
      // Đích là trang chủ thì `targetTitle` là khoá dịch, còn lại là tiêu đề bài
      proposals: proposals.map((p) => (p.kind === "homepage" ? { ...p, targetTitle: t(p.targetTitle) } : p)),
      warnings: warnings.map((w) => adminMessage(t, w)),
      cost,
    });
  } catch (e) {
    const message = e instanceof Error ? t(e.message) : t("AI đang bận, vui lòng thử lại.");
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
