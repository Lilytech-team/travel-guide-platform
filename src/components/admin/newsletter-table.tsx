"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { PAGE_SIZES } from "@/lib/admin/table";
import type { AdminT } from "@/lib/admin/i18n";
import type { SubscriberRow } from "@/lib/newsletter/store";
import { AdminButton, AdminHeader } from "./admin-header";
import { useAdminIntlLocale, useAdminT } from "./admin-locale";
import { useAdminSite } from "./admin-site";
import { Checkbox, SearchInput } from "./admin-ui";
import { useCan } from "./admin-user";
import { PageNav, PageSizeSelect } from "./table-pagination";
import { askConfirm } from "./confirm-dialog";

const th = "px-4 text-left text-xs font-medium text-[#616161]";
const td = "border-r border-[#e3e3e3] px-4 last:border-r-0";

const DATE_OPTIONS: Intl.DateTimeFormatOptions = {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
};

const LOCALE_LABEL: Record<string, string> = { en: "Tiếng Việt", sr: "Tiếng Anh", ru: "Tiếng Nga" };

/** Ô bắt đầu bằng = + - @ bị Excel hiểu là công thức; thêm ' để giữ nguyên chữ */
const csvSafe = (cell: string) => (/^[=+\-@\t\r]/.test(cell) ? `'${cell}` : cell);

/** Tải danh sách đang lọc thành CSV (tiêu đề cột theo ngôn ngữ quản trị); có BOM để Excel đọc đúng tiếng Việt. */
function downloadCsv(rows: SubscriberRow[], t: AdminT, dateFormat: Intl.DateTimeFormat, timeZone: string) {
  const lines = [
    [t("Email"), t("Ngôn ngữ đăng ký"), t("Thời gian đăng ký")],
    ...rows.map((row) => [
      row.email,
      LOCALE_LABEL[row.locale] ? t(LOCALE_LABEL[row.locale]) : row.locale,
      dateFormat.format(new Date(row.createdAt)),
    ]),
  ].map((cells) => cells.map((cell) => `"${csvSafe(cell).replace(/"/g, '""')}"`).join(","));
  const url = URL.createObjectURL(new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `newsletter-${new Date().toLocaleDateString("en-CA", { timeZone })}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

/** Email khách để lại ở ô "Đăng ký nhận tin" trong footer. */
export function NewsletterTable({ subscribers }: { subscribers: SubscriberRow[] }) {
  const t = useAdminT();
  const intlLocale = useAdminIntlLocale();
  const { timeZone } = useAdminSite();
  const dateFormat = useMemo(() => new Intl.DateTimeFormat(intlLocale, { ...DATE_OPTIONS, timeZone }), [intlLocale, timeZone]);
  const router = useRouter();
  const canDelete = useCan("newsletter.delete");
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(1);
  const [size, setSize] = useState<number>(PAGE_SIZES[0]);
  const [selected, setSelected] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const query = keyword.trim().toLowerCase();
  const filtered = subscribers.filter((row) => !query || row.email.includes(query));
  const pageCount = Math.max(1, Math.ceil(filtered.length / size));
  const current = Math.min(page, pageCount);
  const visible = filtered.slice((current - 1) * size, current * size);
  const from = filtered.length === 0 ? 0 : (current - 1) * size + 1;
  const to = Math.min(current * size, filtered.length);

  // Bỏ chọn những dòng đã bị xóa ở nơi khác
  const chosen = selected.filter((id) => subscribers.some((row) => row.id === id));
  const allSelected = visible.length > 0 && visible.every((row) => chosen.includes(row.id));
  const someSelected = !allSelected && visible.some((row) => chosen.includes(row.id));
  const toggleAll = () => {
    const ids = visible.map((row) => row.id);
    setSelected(allSelected ? chosen.filter((id) => !ids.includes(id)) : [...new Set([...chosen, ...ids])]);
  };
  const toggleOne = (id: string) =>
    setSelected(chosen.includes(id) ? chosen.filter((item) => item !== id) : [...chosen, id]);

  const remove = async (ids: string[]) => {
    if (busy || !ids.length) return;
    const title = ids.length === 1 ? t("Xóa email này?") : t("Xóa {n} email đã chọn?", { n: ids.length });
    const message = t("Email sẽ bị xóa khỏi danh sách nhận tin. Thao tác này không thể hoàn tác.");
    if (!(await askConfirm({ title, message, confirmLabel: t("Xóa"), danger: true }))) return;
    setBusy(true);
    setError("");
    const response = await fetch("/api/admin/newsletter", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids }),
    }).catch(() => null);
    setBusy(false);
    if (!response?.ok) {
      const result = await response?.json().catch(() => null);
      setError(typeof result?.error === "string" ? result.error : t("Không xóa được email. Vui lòng thử lại."));
      return;
    }
    setSelected(chosen.filter((id) => !ids.includes(id)));
    router.refresh();
  };

  return (
    <>
      <AdminHeader title={t("Đăng ký nhận tin")} subtitle={t("Email khách để lại ở ô đăng ký nhận tin cuối mỗi trang.")}>
        <AdminButton
          variant="neutral"
          icon="/images/admin/download.svg"
          disabled={filtered.length === 0}
          onClick={() => downloadCsv(filtered, t, dateFormat, timeZone)}
        >
          {t("Tải CSV")}
        </AdminButton>
      </AdminHeader>

      <div className="flex flex-col gap-4 p-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <SearchInput
            aria-label={t("Tìm email")}
            placeholder={t("Tìm kiếm")}
            value={keyword}
            onChange={(e) => {
              setKeyword(e.target.value);
              setPage(1);
            }}
            wrapperClassName="w-full sm:w-[360px]"
          />
          <div className="flex flex-wrap items-center gap-4">
            {chosen.length > 0 && canDelete && (
              <AdminButton
                variant="neutral"
                icon="/images/admin/trash-red.svg"
                disabled={busy}
                onClick={() => remove(chosen)}
                className="text-[#c70a24]!"
              >
                {t("Xóa {n} email", { n: chosen.length })}
              </AdminButton>
            )}
            <p className="text-sm leading-5 text-[#303030]">{t("Tổng bản ghi: {n}", { n: subscribers.length })}</p>
          </div>
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-lg border border-[#c70a24]/30 bg-[#c70a24]/8 px-4 py-2.5 text-sm text-[#c70a24]"
          >
            {error}
          </p>
        )}

        <div className="overflow-hidden rounded-xl bg-white shadow-card max-sm:-mx-4 max-sm:rounded-none max-sm:border-x-0">
          <div className="relative overflow-x-auto">
            <table className="w-full min-w-[640px] table-fixed font-roboto text-sm text-[#303030]">
              <thead className="bg-[#f7f7f7] leading-4">
                <tr className="h-10 border-b border-[#ebebeb]">
                  <th className={th}>
                    <div className="flex items-center gap-4">
                      {canDelete && (
                        <Checkbox
                          checked={allSelected}
                          indeterminate={someSelected}
                          onChange={toggleAll}
                          label={t("Chọn tất cả email trong trang")}
                        />
                      )}
                      {t("Email")}
                    </div>
                  </th>
                  <th className={`${th} w-[140px]`}>{t("Ngôn ngữ đăng ký")}</th>
                  <th className={`${th} w-[170px]`}>{t("Thời gian đăng ký")}</th>
                  {canDelete && (
                    <th className={`${th} w-[72px]`}>
                      <span className="sr-only">{t("Thao tác")}</span>
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="leading-5">
                {visible.map((row) => (
                  <tr key={row.id} className="h-14 border-b border-[#e3e3e3] last:border-b-0 hover:bg-black/2">
                    <td className={td}>
                      <div className="flex items-center gap-4">
                        {canDelete && (
                          <Checkbox
                            checked={chosen.includes(row.id)}
                            onChange={() => toggleOne(row.id)}
                            label={t("Chọn {name}", { name: row.email })}
                          />
                        )}
                        <a href={`mailto:${row.email}`} className="truncate hover:text-[#005bd3] hover:underline">
                          {row.email}
                        </a>
                      </div>
                    </td>
                    <td className={td}>{LOCALE_LABEL[row.locale] ? t(LOCALE_LABEL[row.locale]) : row.locale}</td>
                    <td className={td}>{dateFormat.format(new Date(row.createdAt))}</td>
                    {canDelete && (
                      <td className={td}>
                        <button
                          type="button"
                          aria-label={t("Xóa {name}", { name: row.email })}
                          disabled={busy}
                          onClick={() => remove([row.id])}
                          className="flex transition-opacity hover:opacity-70 disabled:opacity-40"
                        >
                          <Image src="/images/admin/trash.svg" alt="" width={24} height={24} />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
                {visible.length === 0 && (
                  <tr>
                    <td colSpan={canDelete ? 4 : 3} className="py-10 text-center text-[#616161]">
                      {subscribers.length === 0 ? t("Chưa có email đăng ký nào") : t("Không tìm thấy email phù hợp")}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e3e3e3] px-4 py-3">
            <PageSizeSelect
              value={size}
              onChange={(next) => {
                setSize(next);
                setPage(1);
              }}
            />
            <p className="font-roboto text-sm leading-5 text-[#616161]">
              {t("Hiển thị từ {from} đến {to} trong {total} kết quả", { from, to, total: filtered.length })}
            </p>
            {/* Thiết kế ẩn phân trang khi chỉ có một trang; giữ chỗ để hai khối kia không xê dịch */}
            <div className={pageCount > 1 ? "" : "invisible"}>
              <PageNav label={t("Phân trang email")} page={current} pageCount={pageCount} onChange={setPage} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
