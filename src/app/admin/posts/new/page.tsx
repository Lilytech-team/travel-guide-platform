import { PostForm } from "@/components/admin/post-form";
import { NoAccess } from "@/components/admin/admin-ui";
import { getAdminSession, sessionCan } from "@/lib/admin/auth";
import { postFormOptions } from "@/lib/posts/store";

export default async function AdminPostCreatePage() {
  const session = await getAdminSession();
  if (!session) return null;
  if (!sessionCan(session, "post.create")) return <NoAccess />;
  const options = await postFormOptions();
  return <PostForm mode="create" {...options} currentUserId={session.user.id} canDelete={false} />;
}
