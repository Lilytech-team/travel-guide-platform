import Image from "next/image";
import Link from "next/link";
import { AdminHeader } from "@/components/admin/admin-header";
import { NoAccess } from "@/components/admin/admin-ui";
import { getAdminSession, sessionCan } from "@/lib/admin/auth";
import { ADMIN_INTL_LOCALE, adminTranslator } from "@/lib/admin/i18n";
import { getAdminLocale } from "@/lib/admin/i18n/server";
import { listPagesForAdmin } from "@/lib/pages/store";
import { PAGE_ADMIN } from "@/lib/pages/types";

const th = "border-r border-[#e0e0e0] px-4 text-left font-semibold last:border-r-0";
const td = "border-r border-black/12 px-4 last:border-r-0";

const DATE_OPTIONS: Intl.DateTimeFormatOptions = {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Ho_Chi_Minh",
};

const badge = "rounded-full border px-2 py-0.5 text-xs leading-[17px]";

/** Các trang ở cột "Thông tin" của footer. */
export default async function AdminPagesPage() {
  // Layout đã hiện form đăng nhập; kiểm tra lại để không đọc dữ liệu khi chưa đăng nhập
  const session = await getAdminSession();
  if (!session) return null;
  const locale = await getAdminLocale();
  const t = adminTranslator(locale);
  if (!sessionCan(session, "site.pages")) return <NoAccess>{t("Bạn không có quyền chỉnh sửa cấu hình này.")}</NoAccess>;
  const pages = await listPagesForAdmin();
  const dateFormat = new Intl.DateTimeFormat(ADMIN_INTL_LOCALE[locale], DATE_OPTIONS);

  return (
    <>
      <AdminHeader title={t("Trang thông tin")} subtitle={t("Các trang ở cột “Thông tin” của footer.")} />
      <div className="flex flex-col gap-4 p-4">
        <div className="overflow-hidden rounded-2xl border border-black/12 bg-white max-sm:-mx-4 max-sm:rounded-none max-sm:border-x-0">
          <div className="relative overflow-x-auto">
            <table className="w-full min-w-[760px] table-fixed font-roboto text-sm text-black/90">
              <thead className="bg-[#f2f2f2] leading-[22px]">
                <tr className="h-14 border-b border-[#e0e0e0]">
                  <th className={th}>{t("Trang")}</th>
                  <th className={`${th} w-[140px]`}>{t("Đường dẫn")}</th>
                  <th className={`${th} w-[130px]`}>{t("Hiển thị")}</th>
                  <th className={`${th} w-[130px]`}>{t("Bản tiếng Anh")}</th>
                  <th className={`${th} w-[170px]`}>{t("Cập nhật lúc")}</th>
                  <th className={`${th} w-[72px]`}>
                    <span className="sr-only">{t("Thao tác")}</span>
                  </th>
                </tr>
              </thead>
              <tbody className="leading-5">
                {pages.map((page) => (
                  <tr key={page.slug} className="h-16 border-b border-black/12 last:border-b-0 hover:bg-black/2">
                    <td className={td}>
                      <Link href={`/admin/pages/${page.slug}`} className="font-medium hover:text-[#2563eb]">
                        {page.title}
                      </Link>
                      <p className="truncate text-xs leading-[17px] text-black/60">
                        {t(PAGE_ADMIN[page.slug].description)}
                      </p>
                    </td>
                    <td className={td}>
                      <a
                        href={`/${page.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        className="hover:text-[#2563eb] hover:underline"
                      >
                        /{page.slug}
                      </a>
                    </td>
                    <td className={td}>
                      {page.visible ? (
                        <span className={`${badge} border-[#81c784] bg-[#f4faf5] text-[#2e7d32]`}>{t("Đang hiện")}</span>
                      ) : (
                        <span className={`${badge} border-black/12 bg-[#f5f5f4] text-black/60`}>{t("Đã ẩn")}</span>
                      )}
                    </td>
                    <td className={td}>{page.translated ? t("Đã dịch") : t("Dùng tiếng Việt")}</td>
                    <td className={td}>
                      {page.updatedAt ? dateFormat.format(new Date(page.updatedAt)) : t("Nội dung mặc định")}
                    </td>
                    <td className={td}>
                      <Link
                        href={`/admin/pages/${page.slug}`}
                        aria-label={t("Sửa trang {title}", { title: page.title })}
                        className="flex transition-opacity hover:opacity-70"
                      >
                        <Image src="/images/admin/pencil.svg" alt="" width={24} height={24} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
