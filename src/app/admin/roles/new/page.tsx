import { NoAccess } from "@/components/admin/admin-ui";
import { RoleForm } from "@/components/admin/role-form";
import { getAdminSession, isAdmin } from "@/lib/admin/auth";

export default async function AdminRoleCreatePage() {
  const session = await getAdminSession();
  if (!session) return null;
  if (!isAdmin(session)) return <NoAccess>Bạn không có quyền quản lý vai trò.</NoAccess>;
  return <RoleForm />;
}
