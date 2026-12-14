import { NextResponse } from "next/server";
import { authorize } from "@/lib/admin/auth";
import { getAdminT } from "@/lib/admin/i18n/server";
import { addCost, NO_COST, type Cost, type Usage } from "@/lib/ai/pricing";
import { drawImage } from "@/lib/posts/ai-writer";

/**
 * Vẽ một ảnh (bìa hoặc minh hoạ) từ prompt và lưu như ảnh tải lên, nên URL trả
 * về qua được cùng kiểm tra với ảnh chọn bằng tay.
 */
export async function POST(request: Request) {
  const guard = await authorize(["post.create", "post.update_own", "post.update_all"]);
  if ("error" in guard) return guard.error;
  const t = await getAdminT();

  const body = (await request.json().catch(() => null)) as { prompt?: unknown } | null;
  const prompt = typeof body?.prompt === "string" ? body.prompt.trim().slice(0, 2000) : "";
  if (!prompt) return NextResponse.json({ error: t("Hãy nhập prompt tạo ảnh.") }, { status: 400 });

  let cost: Cost = NO_COST;
  const meter = { add: (u: Usage) => (cost = addCost(cost, u)) };
  try {
    const url = await drawImage(prompt, { meter });
    return NextResponse.json({ url, cost });
  } catch (e) {
    console.error(e);
    const message = e instanceof Error && e.message ? t(e.message) : t("Không tạo được ảnh.");
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
