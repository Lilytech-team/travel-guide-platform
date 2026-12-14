import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { authorize } from "@/lib/admin/auth";
import { deleteChatSession, setChatHandled } from "@/lib/chat/sessions";

const fail = (message: string, status = 400) => NextResponse.json({ error: message }, { status });

/** Đánh dấu đã xử lý hoặc chưa: `{ handled }`. */
export async function PATCH(request: Request, { params }: RouteContext<"/api/admin/chat/[id]">) {
  const guard = await authorize("chat.handle");
  if ("error" in guard) return guard.error;

  const body = (await request.json().catch(() => null)) as { handled?: unknown } | null;
  if (typeof body?.handled !== "boolean") return fail("Dữ liệu không hợp lệ.");
  const { id } = await params;
  if (!(await setChatHandled(id, body.handled))) return fail("Hội thoại không còn tồn tại.", 404);
  revalidatePath("/admin/chat-ai");
  return NextResponse.json({ ok: true });
}

export async function DELETE(_request: Request, { params }: RouteContext<"/api/admin/chat/[id]">) {
  const guard = await authorize("chat.delete");
  if ("error" in guard) return guard.error;

  const { id } = await params;
  if (!(await deleteChatSession(id))) return fail("Hội thoại không còn tồn tại.", 404);
  revalidatePath("/admin/chat-ai");
  return NextResponse.json({ ok: true });
}
