import { CommentTable } from "@/components/admin/comment-table";
import { NoAccess } from "@/components/admin/admin-ui";
import { getAdminSession, sessionCan } from "@/lib/admin/auth";
import { listComments } from "@/lib/comments/store";

export default async function AdminCommentsPage() {
  // Layout đã hiện form đăng nhập; kiểm tra lại để không đọc dữ liệu khi chưa đăng nhập
  const session = await getAdminSession();
  if (!session) return null;
  if (!sessionCan(session, "comment.view")) return <NoAccess />;
  return <CommentTable comments={await listComments()} />;
}
