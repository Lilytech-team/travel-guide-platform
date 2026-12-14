import { notFound } from "next/navigation";
import { PostForm } from "@/components/admin/post-form";
import { NoAccess } from "@/components/admin/admin-ui";
import { getAdminSession, sessionCan } from "@/lib/admin/auth";
import { getPost, postFormOptions } from "@/lib/posts/store";

export default async function AdminPostEditPage({ params }: PageProps<"/admin/posts/[id]">) {
  const session = await getAdminSession();
  if (!session) return null;
  if (!sessionCan(session, "post.view")) return <NoAccess />;
  const { id } = await params;
  const [post, options] = await Promise.all([getPost(id), postFormOptions()]);
  if (!post) notFound();
  return (
    <PostForm
      mode="edit"
      initial={post}
      {...options}
      currentUserId={session.user.id}
      canDelete={sessionCan(session, "post.delete")}
    />
  );
}
