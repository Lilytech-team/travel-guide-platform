import { notFound } from "next/navigation";
import { NoAccess } from "@/components/admin/admin-ui";
import { RoleForm } from "@/components/admin/role-form";
import { getAdminSession, isAdmin } from "@/lib/admin/auth";
import { getAdminT } from "@/lib/admin/i18n/server";
import { listRoleRows } from "@/lib/roles/store";

export default async function AdminRoleEditPage({ params }: PageProps<"/admin/roles/[id]">) {
  const session = await getAdminSession();
  if (!session) return null;
  if (!isAdmin(session)) {
    const t = await getAdminT();
    return <NoAccess>{t("Bạn không có quyền quản lý vai trò.")}</NoAccess>;
  }

  const { id } = await params;
  const role = (await listRoleRows()).find((row) => row.id === id);
  if (!role) notFound();
  return <RoleForm role={role} />;
}
