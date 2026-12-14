import { NextResponse } from "next/server";
import { authorize } from "@/lib/admin/auth";
import { getAdminT } from "@/lib/admin/i18n/server";
import { addCost, NO_COST, type Cost, type Usage } from "@/lib/ai/pricing";
import { runPostLinks } from "@/lib/internal-links/engine";
import { getInternalLinkSettings } from "@/lib/internal-links/settings";
import { MAX_BATCH } from "@/lib/internal-links/types";

/** Tối đa số bài gắn link trong một lần bấm, tránh gọi AI quá nhiều. */
const MAX_ITEMS = MAX_BATCH;

const str = (value: unknown) => (typeof value === "string" ? value : "");

type Item = { postId: string; keyword: string };

type Result = {
  postId: string;
  title: string;
  ok: boolean;
  /** Số link đã gắn (trang chủ + self + liên quan). */
  applied: number;
  homepage: boolean;
  self: boolean;
  related: number;
  error?: string;
};

/**
 * Gắn internal link hàng loạt cho các bài đã viết (chọn ở hàng đợi AI). Dùng
 * chung bộ gắn và cài đặt của trang /admin/internal-links: link trang chủ,
 * self-link (nếu bật), bài liên quan và link vào từ bài cũ.
 */
export async function POST(request: Request) {
  const guard = await authorize(["post.create", "post.update_own", "post.update_all"]);
  if ("error" in guard) return guard.error;
  const t = await getAdminT();
  const userId = guard.session.user.id;

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const items: Item[] = (Array.isArray(body?.items) ? body.items : [])
    .map((raw) => ({ postId: str(raw?.postId).trim(), keyword: str(raw?.keyword).trim() }))
    .filter((it) => it.postId);
  if (!items.length) {
    return NextResponse.json({ error: t("Chưa chọn bài nào để gắn internal link.") }, { status: 400 });
  }
  if (items.length > MAX_ITEMS) {
    return NextResponse.json({ error: t("Mỗi lần chỉ gắn tối đa {n} bài.", { n: MAX_ITEMS }) }, { status: 400 });
  }

  let cost: Cost = NO_COST;
  const meter = { add: (u: Usage) => (cost = addCost(cost, u)) };
  const settings = await getInternalLinkSettings();

  const results: Result[] = [];
  for (const item of items) {
    try {
      const run = await runPostLinks({ postId: item.postId, keyword: item.keyword || undefined, settings, meter, userId });
      results.push({
        postId: item.postId,
        title: "",
        ok: true,
        applied: run.applied,
        homepage: run.byKind.homepage > 0,
        self: run.byKind.self > 0,
        related: run.byKind.related + run.byKind.reverse,
      });
    } catch (e) {
      results.push({
        postId: item.postId,
        title: "",
        ok: false,
        applied: 0,
        homepage: false,
        self: false,
        related: 0,
        error: e instanceof Error ? t(e.message) : t("Lỗi không rõ."),
      });
    }
  }

  return NextResponse.json({ cost, results });
}
