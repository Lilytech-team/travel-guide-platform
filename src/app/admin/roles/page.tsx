import { NoAccess } from "@/components/admin/admin-ui";
import { RoleTable } from "@/components/admin/role-table";
import { getAdminSession, isAdmin } from "@/lib/admin/auth";
import { getAdminT } from "@/lib/admin/i18n/server";
import { listRoleRows } from "@/lib/roles/store";

export default async function AdminRolesPage() {
  // Layout đã hiện form đăng nhập; kiểm tra lại để không đọc dữ liệu khi chưa đăng nhập
  const session = await getAdminSession();
  if (!session) return null;
  if (!isAdmin(session)) {
    const t = await getAdminT();
    return <NoAccess>{t("Bạn không có quyền quản lý vai trò.")}</NoAccess>;
  }
  return <RoleTable rows={await listRoleRows()} />;
}
