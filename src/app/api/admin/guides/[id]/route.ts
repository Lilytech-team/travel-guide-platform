import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { authorize } from "@/lib/admin/auth";
import type { AdminT } from "@/lib/admin/i18n";
import { getAdminT } from "@/lib/admin/i18n/server";
import { GUIDES_TAG } from "@/lib/guides/public";
import { deleteGuide, updateGuide } from "@/lib/guides/store";
import { readGuide } from "../validate";

const notFound = (t: AdminT) =>
  NextResponse.json({ error: t("Hướng dẫn viên không còn tồn tại.") }, { status: 404 });

export async function PUT(request: Request, ctx: RouteContext<"/api/admin/guides/[id]">) {
  const guard = await authorize("site.pages");
  if ("error" in guard) return guard.error;
  const t = await getAdminT();

  const { id } = await ctx.params;
  const result = await readGuide(request, t, id);
  if ("error" in result) return result.error;

  if (!(await updateGuide(id, result.guide))) return notFound(t);
  revalidatePath("/admin/guides");
  revalidateTag(GUIDES_TAG, { expire: 0 });
  return NextResponse.json({ id, ...result.guide });
}

export async function DELETE(_request: Request, ctx: RouteContext<"/api/admin/guides/[id]">) {
  const guard = await authorize("site.pages");
  if ("error" in guard) return guard.error;
  const t = await getAdminT();

  const { id } = await ctx.params;
  if (!(await deleteGuide(id))) return notFound(t);
  revalidatePath("/admin/guides");
  revalidateTag(GUIDES_TAG, { expire: 0 });
  return NextResponse.json({ ok: true });
}
