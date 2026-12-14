import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { authorize } from "@/lib/admin/auth";
import { getAdminT } from "@/lib/admin/i18n/server";
import { deleteInquiries, setInquiryHandled } from "@/lib/inquiries/store";

const fail = (message: string, status = 400) => NextResponse.json({ error: message }, { status });

/** Đánh dấu đã / chưa xử lý: `{ id, handled }`. */
export async function PATCH(request: Request) {
  const guard = await authorize("inquiry.handle");
  if ("error" in guard) return guard.error;
  const t = await getAdminT();

  const body = (await request.json().catch(() => null)) as { id?: unknown; handled?: unknown } | null;
  if (typeof body?.id !== "string" || typeof body.handled !== "boolean") return fail(t("Dữ liệu không hợp lệ."));
  if (!(await setInquiryHandled(body.id, body.handled))) return fail(t("Yêu cầu không còn tồn tại."), 404);
  revalidatePath("/admin/inquiries");
  return NextResponse.json({ ok: true });
}

/** Xóa các yêu cầu đã chọn: `{ ids }`. */
export async function DELETE(request: Request) {
  const guard = await authorize("inquiry.delete");
  if ("error" in guard) return guard.error;
  const t = await getAdminT();

  const ids = (await request.json().catch(() => null))?.ids;
  const list = Array.isArray(ids) ? ids.filter((id): id is string => typeof id === "string").slice(0, 500) : [];
  if (!list.length) return fail(t("Chưa chọn yêu cầu nào."));
  const deleted = await deleteInquiries(list);
  if (!deleted) return fail(t("Yêu cầu không còn tồn tại."), 404);
  revalidatePath("/admin/inquiries");
  return NextResponse.json({ deleted });
}
