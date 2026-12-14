import { NextResponse } from "next/server";
import { authorize } from "@/lib/admin/auth";
import type { AdminT } from "@/lib/admin/i18n";
import { getAdminT } from "@/lib/admin/i18n/server";
import { USER_ROLE } from "@/lib/auth/permissions";
import { updateRole } from "@/lib/roles/store";
import { readRole, removeRoles, revalidateRoles } from "../validate";

const notFound = (t: AdminT) => NextResponse.json({ error: t("Vai trò không còn tồn tại.") }, { status: 404 });

export async function PUT(request: Request, ctx: RouteContext<"/api/admin/roles/[id]">) {
  const guard = await authorize("admin");
  if ("error" in guard) return guard.error;
  const t = await getAdminT();

  const { id } = await ctx.params;
  // Vai trò người dùng trang công khai không có quyền quản trị nào để sửa
  if (id === USER_ROLE) return notFound(t);
  const result = await readRole(request, t, id);
  if ("error" in result) return result.error;

  if (!(await updateRole(id, result.role))) return notFound(t);
  revalidateRoles();
  return NextResponse.json({ id });
}

export async function DELETE(_request: Request, ctx: RouteContext<"/api/admin/roles/[id]">) {
  const guard = await authorize("admin");
  if ("error" in guard) return guard.error;
  const t = await getAdminT();

  const { id } = await ctx.params;
  return removeRoles([id], t);
}
