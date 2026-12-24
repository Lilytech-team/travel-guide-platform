import { NoAccess } from "@/components/admin/admin-ui";
import { SeoPagesForm } from "@/components/admin/seo-pages-form";
import { getAdminSession, sessionCan } from "@/lib/admin/auth";
import { getAdminT } from "@/lib/admin/i18n/server";
import { getSeoPages } from "@/lib/site/store";

export default async function AdminSeoPagesPage() {
  const session = await getAdminSession();
  if (!session) return null;
  if (!sessionCan(session, "site.seo")) {
    const t = await getAdminT();
    return <NoAccess>{t("Bạn không có quyền chỉnh sửa cấu hình này.")}</NoAccess>;
  }
  return <SeoPagesForm initial={await getSeoPages()} />;
}
