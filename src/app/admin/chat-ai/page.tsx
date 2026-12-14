import { NoAccess } from "@/components/admin/admin-ui";
import { ChatManager } from "@/components/admin/chat-manager";
import { getAdminSession, sessionCan } from "@/lib/admin/auth";
import { listChatSessions } from "@/lib/chat/sessions";

export default async function AdminChatPage() {
  // Layout đã hiện form đăng nhập; kiểm tra lại để không đọc dữ liệu khi chưa đăng nhập
  const session = await getAdminSession();
  if (!session) return null;
  if (!sessionCan(session, "chat.view")) return <NoAccess />;
  return <ChatManager sessions={await listChatSessions()} />;
}
