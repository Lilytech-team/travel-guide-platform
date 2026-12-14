import { FeaturedPostsForm } from "@/components/admin/featured-posts-form";
import { NoAccess } from "@/components/admin/admin-ui";
import { getAdminSession, sessionCan } from "@/lib/admin/auth";
import { getAdminT } from "@/lib/admin/i18n/server";
import { getFeaturedPostIds, listFeaturedPostOptions } from "@/lib/posts/featured";

export default async function AdminFeaturedPostsPage() {
  // Layout đã hiện form đăng nhập; kiểm tra lại để không đọc dữ liệu khi chưa đăng nhập
  const session = await getAdminSession();
  if (!session) return null;
  if (!sessionCan(session, "site.pages")) {
    const t = await getAdminT();
    return <NoAccess>{t("Bạn không có quyền chỉnh sửa mục này.")}</NoAccess>;
  }

  const [ids, options] = await Promise.all([getFeaturedPostIds(), listFeaturedPostOptions()]);
  // Bỏ id của bài đã bị xóa
  const initial = ids.filter((id) => options.some((option) => option.id === id));
  return <FeaturedPostsForm options={options} initial={initial} />;
}
