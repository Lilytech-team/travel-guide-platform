import { PostCategoryTable } from "@/components/admin/post-category-table";
import { NoAccess } from "@/components/admin/admin-ui";
import { getAdminSession, sessionCan } from "@/lib/admin/auth";
import { listPostCategories } from "@/lib/posts/store";

export default async function AdminPostCategoriesPage() {
  // Layout đã hiện form đăng nhập; kiểm tra lại để không đọc dữ liệu khi chưa đăng nhập
  const session = await getAdminSession();
  if (!session) return null;
  if (!sessionCan(session, "post.view")) return <NoAccess />;
  return (
    <PostCategoryTable
      categories={await listPostCategories()}
      canDelete={sessionCan(session, "post.delete")}
    />
  );
}
