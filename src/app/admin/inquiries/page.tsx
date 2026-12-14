import { NoAccess } from "@/components/admin/admin-ui";
import { InquiryTable } from "@/components/admin/inquiry-table";
import { getAdminSession, sessionCan } from "@/lib/admin/auth";
import { listInquiries } from "@/lib/inquiries/store";

export default async function AdminInquiriesPage() {
  // Layout đã hiện form đăng nhập; kiểm tra lại để không đọc dữ liệu khi chưa đăng nhập
  const session = await getAdminSession();
  if (!session) return null;
  if (!sessionCan(session, "inquiry.view")) return <NoAccess />;
  return <InquiryTable inquiries={await listInquiries()} />;
}
