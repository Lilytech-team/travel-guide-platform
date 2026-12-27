import { NoAccess } from "@/components/admin/admin-ui";
import { ChatGuideForm } from "@/components/admin/chat-guide-form";
import { getAdminSession, sessionCan } from "@/lib/admin/auth";
import { getChatGuide } from "@/lib/chat/guide";

export default async function AdminChatGuidePage() {
  const session = await getAdminSession();
  if (!session) return null;
  if (!sessionCan(session, "chat.guide")) return <NoAccess />;
  return <ChatGuideForm initial={await getChatGuide()} />;
}
