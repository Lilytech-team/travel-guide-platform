import { PostImport } from "@/components/admin/post-import";
import { NoAccess } from "@/components/admin/admin-ui";
import { getAdminSession, sessionCan } from "@/lib/admin/auth";

export const metadata = { title: "Nhập bài viết từ Excel" };

export default async function AdminPostImportPage() {
  const session = await getAdminSession();
  if (!session) return null;
  if (!sessionCan(session, "post.create")) return <NoAccess />;
  return <PostImport />;
}
