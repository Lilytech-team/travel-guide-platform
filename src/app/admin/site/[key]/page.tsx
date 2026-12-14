import { notFound } from "next/navigation";
import { NoAccess } from "@/components/admin/admin-ui";
import { SiteSettingsForm } from "@/components/admin/site-settings-form";
import { getAdminSession, sessionCan } from "@/lib/admin/auth";
import { getAdminT } from "@/lib/admin/i18n/server";
import { getSiteContent, getSiteTranslation } from "@/lib/site/store";
import { isSiteKey, SITE_PAGES } from "@/lib/site/types";

export default async function AdminSiteSettingsPage({ params }: PageProps<"/admin/site/[key]">) {
  const { key } = await params;
  if (!isSiteKey(key)) notFound();
  const session = await getAdminSession();
  if (!session) return null;
  if (!sessionCan(session, key === "seo" ? "site.seo" : "site.pages")) {
    const t = await getAdminT();
    return <NoAccess>{t("Bạn không có quyền chỉnh sửa cấu hình này.")}</NoAccess>;
  }

  const [content, translation] = await Promise.all([getSiteContent(key), getSiteTranslation(key, "en")]);
  return (
    <SiteSettingsForm key={key} settingKey={key} page={SITE_PAGES[key]} initial={content} translation={translation} />
  );
}
