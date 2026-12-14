import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { authorize } from "@/lib/admin/auth";
import { getAdminT } from "@/lib/admin/i18n/server";
import { deleteSubscribers } from "@/lib/newsletter/store";

const fail = (message: string, status = 400) => NextResponse.json({ error: message }, { status });

const readIds = (body: unknown) => {
  const ids = (body as { ids?: unknown } | null)?.ids;
  return Array.isArray(ids) ? ids.filter((id): id is string => typeof id === "string").slice(0, 500) : [];
};

/** Xóa các email đã chọn: `{ ids }`. */
export async function DELETE(request: Request) {
  const guard = await authorize("newsletter.delete");
  if ("error" in guard) return guard.error;
  const t = await getAdminT();

  const ids = readIds(await request.json().catch(() => null));
  if (!ids.length) return fail(t("Chưa chọn email nào."));
  const deleted = await deleteSubscribers(ids);
  if (!deleted) return fail(t("Email không còn tồn tại."), 404);
  revalidatePath("/admin/newsletter");
  return NextResponse.json({ deleted });
}
