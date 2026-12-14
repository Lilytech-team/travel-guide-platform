import { NextResponse } from "next/server";
import { authorize } from "@/lib/admin/auth";
import { USER_ROLE } from "@/lib/auth/permissions";
import { updateRole } from "@/lib/roles/store";
import { readRole, removeRoles, revalidateRoles } from "../validate";

const notFound = () => NextResponse.json({ error: "Vai trò không còn tồn tại." }, { status: 404 });

export async function PUT(request: Request, ctx: RouteContext<"/api/admin/roles/[id]">) {
  const guard = await authorize("admin");
  if ("error" in guard) return guard.error;

  const { id } = await ctx.params;
  // Vai trò người dùng trang công khai không có quyền quản trị nào để sửa
  if (id === USER_ROLE) return notFound();
  const result = await readRole(request, id);
  if ("error" in result) return result.error;

  if (!(await updateRole(id, result.role))) return notFound();
  revalidateRoles();
  return NextResponse.json({ id });
}

export async function DELETE(_request: Request, ctx: RouteContext<"/api/admin/roles/[id]">) {
  const guard = await authorize("admin");
  if ("error" in guard) return guard.error;

  const { id } = await ctx.params;
  return removeRoles([id]);
}
