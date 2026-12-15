import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { authorize } from "@/lib/admin/auth";
import { getAdminT } from "@/lib/admin/i18n/server";
import { GUIDES_TAG } from "@/lib/guides/public";
import { createGuide, reorderGuides } from "@/lib/guides/store";
import { readGuide } from "./validate";

export async function POST(request: Request) {
  const guard = await authorize("site.pages");
  if ("error" in guard) return guard.error;
  const t = await getAdminT();

  const result = await readGuide(request, t);
  if ("error" in result) return result.error;

  const id = await createGuide(result.guide);
  revalidatePath("/admin/guides");
  revalidateTag(GUIDES_TAG, { expire: 0 });
  return NextResponse.json({ id, ...result.guide }, { status: 201 });
}

/** Đổi thứ tự: `{ ids: string[] }`. */
export async function PATCH(request: Request) {
  const guard = await authorize("site.pages");
  if ("error" in guard) return guard.error;
  const t = await getAdminT();

  const body = (await request.json().catch(() => null)) as { ids?: unknown } | null;
  const ids = Array.isArray(body?.ids) ? body.ids.filter((id): id is string => typeof id === "string") : null;
  if (!ids?.length) return NextResponse.json({ error: t("Dữ liệu không hợp lệ.") }, { status: 400 });

  await reorderGuides(ids);
  revalidatePath("/admin/guides");
  revalidateTag(GUIDES_TAG, { expire: 0 });
  return NextResponse.json({ ok: true });
}
