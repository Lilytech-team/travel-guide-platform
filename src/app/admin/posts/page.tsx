import Image from "next/image";
import Link from "next/link";
import { AdminHeader, adminButtonClass } from "@/components/admin/admin-header";
import { PostTable } from "@/components/admin/post-table";
import { NoAccess } from "@/components/admin/admin-ui";
import { getAdminSession, sessionCan } from "@/lib/admin/auth";
import { listPostCategories, listPosts } from "@/lib/posts/store";

export default async function AdminPostsPage() {
  // Layout đã hiện form đăng nhập; kiểm tra lại để không đọc dữ liệu khi chưa đăng nhập
  const session = await getAdminSession();
  if (!session) return null;
  if (!sessionCan(session, "post.view")) return <NoAccess />;

  const [posts, categories] = await Promise.all([listPosts(), listPostCategories()]);

  return (
    <>
      <AdminHeader title="Quản lý bài viết" mobileFab>
        {sessionCan(session, "post.create") && (
          <Link href="/admin/posts/ai" className={`${adminButtonClass("outline")} max-lg:hidden`}>
            <Image src="/images/admin/file-plus-blue.svg" alt="" width={20} height={20} />
            Viết bài AI
          </Link>
        )}
        {sessionCan(session, "post.create") && (
          <Link href="/admin/posts/new" className={adminButtonClass()}>
            <Image src="/images/admin/plus.svg" alt="" width={20} height={20} />
            Tạo
          </Link>
        )}
      </AdminHeader>
      <PostTable
        posts={posts}
        categoryCount={categories.length}
        canDelete={sessionCan(session, "post.delete")}
        canImport={sessionCan(session, "post.create")}
      />
    </>
  );
}
