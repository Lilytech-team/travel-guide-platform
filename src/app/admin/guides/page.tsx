import { GuideTable } from "@/components/admin/guide-table";
import { NoAccess } from "@/components/admin/admin-ui";
import { getAdminSession, sessionCan } from "@/lib/admin/auth";
import { listGuidesForAdmin } from "@/lib/guides/store";

export default async function AdminGuidesPage() {
  // Layout đã hiện form đăng nhập; kiểm tra lại để không đọc dữ liệu khi chưa đăng nhập
  const session = await getAdminSession();
  if (!session) return null;
  if (!sessionCan(session, "site.pages")) return <NoAccess />;
  return <GuideTable guides={await listGuidesForAdmin()} />;
}
