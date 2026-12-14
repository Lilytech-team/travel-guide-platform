import { PostImport } from "@/components/admin/post-import";
import { NoAccess } from "@/components/admin/admin-ui";
import { getAdminSession, sessionCan } from "@/lib/admin/auth";
import { getAdminT } from "@/lib/admin/i18n/server";

export async function generateMetadata() {
  const t = await getAdminT();
  return { title: t("Nhập bài viết từ Excel") };
}

export default async function AdminPostImportPage() {
  const session = await getAdminSession();
  if (!session) return null;
  if (!sessionCan(session, "post.create")) return <NoAccess />;
  return <PostImport />;
}
