import { AdminHeader } from "@/components/admin/admin-header";
import { NoAccess } from "@/components/admin/admin-ui";
import { InternalLinkManager } from "@/components/admin/internal-link-manager";
import { getAdminSession, sessionCan } from "@/lib/admin/auth";
import { getAdminT } from "@/lib/admin/i18n/server";
import { listLinkRows } from "@/lib/internal-links/graph";
import { getInternalLinkSettings } from "@/lib/internal-links/settings";

export default async function AdminInternalLinksPage() {
  const session = await getAdminSession();
  if (!session) return null;
  if (!sessionCan(session, "link.view")) return <NoAccess />;
  const [rows, settings, t] = await Promise.all([listLinkRows(), getInternalLinkSettings(), getAdminT()]);

  return (
    <>
      <AdminHeader
        title={t("Internal link")}
        subtitle={t("Số link ra / vào của từng bài, tìm bài chưa có link vào và gắn link hàng loạt bằng AI.")}
      />
      <InternalLinkManager
        rows={rows}
        settings={settings}
        canRun={sessionCan(session, "link.run")}
        canSettings={sessionCan(session, "link.settings")}
      />
    </>
  );
}
