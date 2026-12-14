import { NoAccess } from "@/components/admin/admin-ui";
import { NewsletterTable } from "@/components/admin/newsletter-table";
import { getAdminSession, sessionCan } from "@/lib/admin/auth";
import { listSubscribers } from "@/lib/newsletter/store";

export default async function AdminNewsletterPage() {
  // Layout đã hiện form đăng nhập; kiểm tra lại để không đọc dữ liệu khi chưa đăng nhập
  const session = await getAdminSession();
  if (!session) return null;
  if (!sessionCan(session, "newsletter.view")) return <NoAccess />;
  return <NewsletterTable subscribers={await listSubscribers()} />;
}
