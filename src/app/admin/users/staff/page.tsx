import { AccountPage } from "@/components/admin/account-page";
import { NoAccess } from "@/components/admin/admin-ui";
import { getAdminSession, isAdmin } from "@/lib/admin/auth";
import { getAdminT } from "@/lib/admin/i18n/server";
import { listStaffRoles } from "@/lib/roles/store";
import { listAccounts } from "@/lib/users/store";

export default async function AdminStaffPage() {
  // Layout đã hiện form đăng nhập; kiểm tra lại để không đọc dữ liệu khi chưa đăng nhập
  const session = await getAdminSession();
  if (!session) return null;
  if (!isAdmin(session)) {
    const t = await getAdminT();
    return <NoAccess>{t("Bạn không có quyền quản lý tài khoản.")}</NoAccess>;
  }
  return <AccountPage kind="staff" accounts={await listAccounts("staff")} roles={await listStaffRoles()} />;
}
