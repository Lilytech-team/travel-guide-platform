import { NextResponse } from "next/server";
import { authorize } from "@/lib/admin/auth";
import { getAdminT } from "@/lib/admin/i18n/server";
import { applyProposals, markLinked } from "@/lib/internal-links/engine";

const str = (value: unknown) => (typeof value === "string" ? value : "");

/** Ghi các link đã duyệt vào bài. `postId` là bài đang được gắn link (để ghi lại lúc gắn). */
export async function POST(request: Request) {
  const guard = await authorize("link.run");
  if ("error" in guard) return guard.error;
  const t = await getAdminT();

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const postId = str(body?.postId);
  const proposals = (Array.isArray(body?.proposals) ? body.proposals : [])
    .slice(0, 50)
    .map((raw) => ({ sourceId: str(raw?.sourceId), href: str(raw?.href), anchor: str(raw?.anchor) }))
    .filter((p) => p.sourceId && p.href && p.anchor);
  if (!postId || !proposals.length) {
    return NextResponse.json({ error: t("Chưa chọn link nào để áp dụng.") }, { status: 400 });
  }

  const result = await applyProposals(proposals, guard.session.user.id);
  await markLinked(postId);
  return NextResponse.json(result);
}
