import { headers } from "next/headers";
import { NextResponse } from "next/server";
import type { AdminT } from "@/lib/admin/i18n";
import { getAdminT } from "@/lib/admin/i18n/server";
import { cache } from "react";
import { auth, type Session } from "@/lib/auth";
import { hasPermission, type PermissionKey } from "@/lib/auth/permission-catalog";
import { ADMIN_ROLE, USER_ROLE } from "@/lib/auth/permissions";
import { listRoles } from "@/lib/roles/store";
import type { Role } from "@/lib/roles/types";

export type AdminSession = Session & { role: Role };

/** Tài khoản quản trị đang đăng nhập kèm vai trò của nó, hoặc null. Chỉ đọc một lần mỗi request. */
export const getAdminSession = cache(async (): Promise<AdminSession | null> => {
  const session = await auth.api.getSession({ headers: await headers() });
  // Người dùng trang công khai đăng nhập được nhưng không vào trang quản trị
  if (!session || session.user.banned || !session.user.role || session.user.role === USER_ROLE) return null;
  // Vai trò đã bị xóa thì coi như không còn quyền gì
  const role = (await listRoles()).find((row) => row.id === session.user.role);
  return role ? { ...session, role } : null;
});

/** True khi vai trò của phiên có quyền (một trong các quyền nếu truyền mảng). */
export function sessionCan(session: AdminSession, required: PermissionKey | readonly PermissionKey[]) {
  return hasPermission(session.role.permissions, required);
}

export function isAdmin(session: AdminSession) {
  return session.user.role === ADMIN_ROLE;
}

/** Những gì màn hình quản trị cần biết về người đang dùng. */
export type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: string;
  roleName: string;
  permissions: string[];
};

export function toAdminUser(session: AdminSession): AdminUser {
  const { id, name, email } = session.user;
  return { id, name, email, role: session.role.id, roleName: session.role.name, permissions: session.role.permissions };
}

const denied = (t: AdminT) =>
  NextResponse.json({ error: t("Tài khoản của bạn không có quyền thực hiện thao tác này.") }, { status: 403 });

/**
 * Chặn ở route handler quản trị: trả về session khi người gọi có quyền
 * `required` (một trong các quyền nếu là mảng), ngược lại trả về response
 * 401/403 để gửi lại. `"admin"` chỉ cho vai trò admin (quản lý tài khoản, vai trò).
 */
export async function authorize(
  required: PermissionKey | readonly PermissionKey[] | typeof ADMIN_ROLE,
): Promise<{ session: AdminSession } | { error: NextResponse }> {
  const [session, t] = await Promise.all([getAdminSession(), getAdminT()]);
  if (!session) {
    return { error: NextResponse.json({ error: t("Chưa đăng nhập.") }, { status: 401 }) };
  }
  const allowed = required === ADMIN_ROLE ? isAdmin(session) : sessionCan(session, required);
  return allowed ? { session } : { error: denied(t) };
}
