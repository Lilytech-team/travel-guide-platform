import { notFound } from "next/navigation";
import { NoAccess } from "@/components/admin/admin-ui";
import { ContentPageForm } from "@/components/admin/content-page-form";
import { getAdminSession, sessionCan } from "@/lib/admin/auth";
import { getAdminT } from "@/lib/admin/i18n/server";
import { getPageForEdit } from "@/lib/pages/store";
import { isPageSlug } from "@/lib/pages/types";

export default async function AdminContentPage({ params }: PageProps<"/admin/pages/[slug]">) {
  const { slug } = await params;
  if (!isPageSlug(slug)) notFound();
  const session = await getAdminSession();
  if (!session) return null;
  if (!sessionCan(session, "site.pages")) {
    const t = await getAdminT();
    return <NoAccess>{t("Bạn không có quyền chỉnh sửa cấu hình này.")}</NoAccess>;
  }
  return <ContentPageForm key={slug} initial={await getPageForEdit(slug)} />;
}
