"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { PAGE_SIZES } from "@/lib/admin/table";
import type { InquiryRow } from "@/lib/inquiries/store";
import { AdminHeader } from "./admin-header";
import { useAdminIntlLocale, useAdminT } from "./admin-locale";
import { useAdminSite } from "./admin-site";
import { SearchInput, Switch } from "./admin-ui";
import { useCan } from "./admin-user";
import { askConfirm } from "./confirm-dialog";
import { PageNav, PageSizeSelect } from "./table-pagination";

const DATE_OPTIONS: Intl.DateTimeFormatOptions = {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
};

const LOCALE_LABEL: Record<string, string> = { en: "Tiếng Việt", sr: "Tiếng Anh", ru: "Tiếng Nga" };

type Filter = "open" | "handled" | "all";
const FILTERS: { value: Filter; label: string }[] = [
  { value: "open", label: "Chưa xử lý" },
  { value: "handled", label: "Đã xử lý" },
  { value: "all", label: "Tất cả" },
];

/** Yêu cầu tư vấn / đặt hướng dẫn viên gửi từ trang Liên hệ. */
export function InquiryTable({ inquiries }: { inquiries: InquiryRow[] }) {
  const t = useAdminT();
  const intlLocale = useAdminIntlLocale();
  const { timeZone } = useAdminSite();
  const dateFormat = useMemo(() => new Intl.DateTimeFormat(intlLocale, { ...DATE_OPTIONS, timeZone }), [intlLocale, timeZone]);
  const router = useRouter();
  const canHandle = useCan("inquiry.handle");
  const canDelete = useCan("inquiry.delete");
  const [filter, setFilter] = useState<Filter>("open");
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(1);
  const [size, setSize] = useState<number>(PAGE_SIZES[0]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const query = keyword.trim().toLowerCase();
  const filtered = inquiries.filter(
    (row) =>
      (filter === "all" || row.handled === (filter === "handled")) &&
      (!query || [row.name, row.email, row.phone, row.message].some((text) => text.toLowerCase().includes(query))),
  );
  const pageCount = Math.max(1, Math.ceil(filtered.length / size));
  const current = Math.min(page, pageCount);
  const visible = filtered.slice((current - 1) * size, current * size);
  const openCount = inquiries.filter((row) => !row.handled).length;

  const send = async (method: "PATCH" | "DELETE", body: object, failure: string) => {
    setBusy(true);
    setError("");
    const response = await fetch("/api/admin/inquiries", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).catch(() => null);
    setBusy(false);
    if (!response?.ok) {
      const result = await response?.json().catch(() => null);
      setError(typeof result?.error === "string" ? result.error : failure);
      return;
    }
    router.refresh();
  };

  const remove = async (row: InquiryRow) => {
    if (busy) return;
    const ok = await askConfirm({
      title: t("Xóa yêu cầu này?"),
      message: t("Yêu cầu của {name} sẽ bị xóa. Thao tác này không thể hoàn tác.", { name: row.name }),
      confirmLabel: t("Xóa"),
      danger: true,
    });
    if (ok) await send("DELETE", { ids: [row.id] }, t("Không xóa được yêu cầu. Vui lòng thử lại."));
  };

  return (
    <>
      <AdminHeader
        title={t("Yêu cầu tư vấn")}
        subtitle={t("Khách gửi từ trang Liên hệ. {n} yêu cầu chưa xử lý.", { n: openCount })}
      />

      <div className="flex flex-col gap-4 p-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div role="group" aria-label={t("Lọc theo trạng thái")} className="flex gap-1 rounded-lg bg-[#f1f1f1] p-1">
            {FILTERS.map((item) => (
              <button
                key={item.value}
                type="button"
                aria-pressed={filter === item.value}
                onClick={() => {
                  setFilter(item.value);
                  setPage(1);
                }}
                className={`rounded-lg px-3 py-1.5 text-sm transition-colors ${
                  filter === item.value ? "bg-white font-medium text-[#303030] shadow-sm" : "text-[#616161] hover:text-[#303030]"
                }`}
              >
                {t(item.label)}
              </button>
            ))}
          </div>
          <SearchInput
            aria-label={t("Tìm yêu cầu")}
            placeholder={t("Tìm theo tên, email, số điện thoại, nội dung")}
            value={keyword}
            onChange={(e) => {
              setKeyword(e.target.value);
              setPage(1);
            }}
            wrapperClassName="w-full sm:w-[360px]"
          />
        </div>

        {error && (
          <p role="alert" className="rounded-lg border border-[#c70a24]/30 bg-[#c70a24]/8 px-4 py-2.5 text-sm text-[#c70a24]">
            {error}
          </p>
        )}

        <ul className="flex flex-col gap-3">
          {visible.map((row) => (
            <li key={row.id} className="flex flex-col gap-3 rounded-xl bg-white shadow-card p-4 font-roboto">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 flex-col gap-1">
                  <p className="text-base font-semibold text-[#303030]">{row.name}</p>
                  <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-[#616161]">
                    <a href={`mailto:${row.email}`} className="hover:text-[#005bd3] hover:underline">
                      {row.email}
                    </a>
                    {row.phone && (
                      <a href={`tel:${row.phone}`} className="hover:text-[#005bd3] hover:underline">
                        {row.phone}
                      </a>
                    )}
                    <span>{LOCALE_LABEL[row.locale] ? t(LOCALE_LABEL[row.locale]) : row.locale}</span>
                    <span>{dateFormat.format(new Date(row.createdAt))}</span>
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  {canHandle && (
                    <span className="flex items-center gap-2 text-sm text-[#303030]">
                      <Switch
                        checked={row.handled}
                        label={t("Đã xử lý")}
                        onChange={() =>
                          !busy && send("PATCH", { id: row.id, handled: !row.handled }, t("Không cập nhật được. Vui lòng thử lại."))
                        }
                      />
                      {t("Đã xử lý")}
                    </span>
                  )}
                  {canDelete && (
                    <button
                      type="button"
                      aria-label={t("Xóa yêu cầu của {name}", { name: row.name })}
                      disabled={busy}
                      onClick={() => remove(row)}
                      className="flex transition-opacity hover:opacity-70 disabled:opacity-40"
                    >
                      <Image src="/images/admin/trash.svg" alt="" width={24} height={24} />
                    </button>
                  )}
                </div>
              </div>
              {(row.travelDate || row.groupSize) && (
                <p className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-[#303030]">
                  {row.travelDate && (
                    <span>
                      <span className="text-[#616161]">{t("Thời gian đi:")} </span>
                      {row.travelDate}
                    </span>
                  )}
                  {row.groupSize && (
                    <span>
                      <span className="text-[#616161]">{t("Số người:")} </span>
                      {row.groupSize}
                    </span>
                  )}
                </p>
              )}
              <p className="text-sm leading-6 whitespace-pre-line text-[#303030]">{row.message}</p>
            </li>
          ))}
          {visible.length === 0 && (
            <li className="rounded-xl bg-white shadow-card py-10 text-center font-roboto text-sm text-[#616161]">
              {inquiries.length === 0 ? t("Chưa có yêu cầu nào") : t("Không có yêu cầu phù hợp")}
            </li>
          )}
        </ul>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <PageSizeSelect
            value={size}
            onChange={(next) => {
              setSize(next);
              setPage(1);
            }}
          />
          <div className={pageCount > 1 ? "" : "invisible"}>
            <PageNav label={t("Phân trang yêu cầu")} page={current} pageCount={pageCount} onChange={setPage} />
          </div>
        </div>
      </div>
    </>
  );
}
