import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import type { AdminT } from "@/lib/admin/i18n";
import { ALL_PERMISSIONS, isPermissionKey } from "@/lib/auth/permission-catalog";
import { ADMIN_ROLE, SYSTEM_ROLES } from "@/lib/auth/permissions";
import { countMembers, deleteRoles, ROLES_TAG, roleNameTaken } from "@/lib/roles/store";
import { MAX_ROLE_DESCRIPTION, MAX_ROLE_NAME, type RoleInput } from "@/lib/roles/types";

const str = (value: unknown) => (typeof value === "string" ? value.trim() : "");

/**
 * Đổi dữ liệu form gửi lên thành vai trò, hoặc thành lỗi để form hiển thị.
 * `id` là vai trò đang sửa (bỏ qua khi kiểm tra trùng tên).
 */
export async function readRole(
  request: Request,
  t: AdminT,
  id?: string,
): Promise<{ role: RoleInput } | { error: NextResponse }> {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const fail = (message: string) => ({ error: NextResponse.json({ error: message }, { status: 400 }) }) as const;
  if (!body) return fail(t("Dữ liệu không hợp lệ."));

  const name = str(body.name);
  if (!name) return fail(t("Hãy nhập tên vai trò."));
  if (name.length > MAX_ROLE_NAME) return fail(t("Tên vai trò tối đa {n} ký tự.", { n: MAX_ROLE_NAME }));
  const description = str(body.description);
  if (description.length > MAX_ROLE_DESCRIPTION) return fail(t("Mô tả tối đa {n} ký tự.", { n: MAX_ROLE_DESCRIPTION }));
  if (await roleNameTaken(name, id)) return fail(t("Đã có vai trò cùng tên."));

  // Giữ thứ tự của danh mục quyền, bỏ khóa lạ; admin luôn đủ quyền
  const wanted = new Set((Array.isArray(body.permissions) ? body.permissions : []).filter(isPermissionKey));
  const permissions = id === ADMIN_ROLE ? ALL_PERMISSIONS : ALL_PERMISSIONS.filter((key) => wanted.has(key));
  return { role: { name, description, permissions } };
}

/** Xóa các vai trò `ids` nếu không phải vai trò hệ thống và không còn tài khoản nào mang. */
export async function removeRoles(ids: string[], t: AdminT) {
  if (ids.some((id) => (SYSTEM_ROLES as readonly string[]).includes(id))) {
    return NextResponse.json({ error: t("Không thể xóa vai trò Admin.") }, { status: 400 });
  }
  const members = await countMembers(ids);
  if (members > 0) {
    return NextResponse.json(
      { error: t("Còn {n} tài khoản đang mang vai trò này. Hãy đổi vai trò của họ trước khi xóa.", { n: members }) },
      { status: 409 },
    );
  }
  const deleted = await deleteRoles(ids);
  if (!deleted) return NextResponse.json({ error: t("Vai trò không còn tồn tại.") }, { status: 404 });
  revalidateRoles();
  return NextResponse.json({ deleted });
}

/** Quyền của mọi phiên quản trị đọc từ bảng vai trò, nên cả khu quản trị phải đọc lại. */
export function revalidateRoles() {
  revalidateTag(ROLES_TAG, { expire: 0 });
  revalidatePath("/admin", "layout");
}
