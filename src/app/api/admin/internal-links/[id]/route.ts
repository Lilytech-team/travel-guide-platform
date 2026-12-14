import { NextResponse } from "next/server";
import { authorize } from "@/lib/admin/auth";
import { getAdminT } from "@/lib/admin/i18n/server";
import { removeLinks } from "@/lib/internal-links/engine";
import { getLinkDetail, internalPath } from "@/lib/internal-links/graph";

/** Từng link ra / link vào của bài. */
export async function GET(_request: Request, { params }: RouteContext<"/api/admin/internal-links/[id]">) {
  const guard = await authorize("link.view");
  if ("error" in guard) return guard.error;
  const t = await getAdminT();
  const detail = await getLinkDetail((await params).id);
  if (!detail) return NextResponse.json({ error: t("Không tìm thấy bài viết.") }, { status: 404 });
  return NextResponse.json(detail);
}

/**
 * Gỡ link trong bài `id`, giữ lại chữ. `{ href }`: chỉ link tới đường dẫn đó;
 * `{ all: true }`: mọi link nội bộ của bài.
 */
export async function DELETE(request: Request, { params }: RouteContext<"/api/admin/internal-links/[id]">) {
  const guard = await authorize("link.run");
  if ("error" in guard) return guard.error;
  const t = await getAdminT();

  const body = (await request.json().catch(() => null)) as { href?: unknown; all?: unknown } | null;
  const path = typeof body?.href === "string" ? internalPath(body.href) : null;
  if (!path && body?.all !== true) return NextResponse.json({ error: t("Chưa chọn link cần gỡ.") }, { status: 400 });

  const removed = await removeLinks((await params).id, body?.all === true ? null : path, guard.session.user.id);
  return NextResponse.json({ removed });
}
