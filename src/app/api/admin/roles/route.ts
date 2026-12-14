import { NextResponse } from "next/server";
import { authorize } from "@/lib/admin/auth";
import { createRole } from "@/lib/roles/store";
import { readRole, removeRoles, revalidateRoles } from "./validate";

export async function POST(request: Request) {
  const guard = await authorize("admin");
  if ("error" in guard) return guard.error;

  const result = await readRole(request);
  if ("error" in result) return result.error;

  const id = await createRole(result.role);
  revalidateRoles();
  return NextResponse.json({ id }, { status: 201 });
}

/** Xóa nhiều vai trò đã chọn trong bảng. */
export async function DELETE(request: Request) {
  const guard = await authorize("admin");
  if ("error" in guard) return guard.error;

  const body = (await request.json().catch(() => null)) as { ids?: unknown } | null;
  const ids = [...new Set(Array.isArray(body?.ids) ? body.ids.filter((id) => typeof id === "string") : [])];
  if (!ids.length) return NextResponse.json({ error: "Chưa chọn vai trò nào." }, { status: 400 });
  return removeRoles(ids);
}
