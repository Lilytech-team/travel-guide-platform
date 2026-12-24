"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { initials, splitList, type Guide, type GuideForm } from "@/lib/guides/types";
import { AdminButton, AdminHeader, adminButtonClass } from "./admin-header";
import { useAdminT } from "./admin-locale";
import { Badge, SearchInput } from "./admin-ui";
import { askConfirm } from "./confirm-dialog";
import { GuideImport } from "./guide-import";
import { GuideModal } from "./guide-modal";
import { exportGuidesXlsx } from "./guide-xlsx";

const th = "px-4 text-left text-xs font-medium text-[#616161]";
const td = "px-4";

type Editing = { mode: "create" } | { mode: "edit"; guide: Guide } | null;

const errorOf = async (response: Response | null, fallback: string) => {
  const result = await response?.json().catch(() => null);
  return typeof result?.error === "string" ? result.error : fallback;
};

/** Trang hướng dẫn viên: thêm, sửa, xóa, đổi thứ tự rồi tải lại danh sách. */
export function GuideTable({ guides }: { guides: Guide[] }) {
  const t = useAdminT();
  const router = useRouter();
  const [error, setError] = useState("");
  const [keyword, setKeyword] = useState("");
  const [editing, setEditing] = useState<Editing>(null);
  const [moving, setMoving] = useState(false);
  const [importing, setImporting] = useState(false);
  const [exporting, setExporting] = useState(false);

  const query = keyword.trim().toLowerCase();
  const visible = query
    ? guides.filter((guide) => guide.name.toLowerCase().includes(query) || guide.regions.toLowerCase().includes(query))
    : guides;

  const remove = async (guide: Guide) => {
    const ok = await askConfirm({
      title: t("Xóa hồ sơ \"{name}\"?", { name: guide.name }),
      message: t("Hồ sơ sẽ bị xóa hẳn khỏi website. Muốn tạm ẩn thì tắt \"Hiện trên website\"."),
      confirmLabel: t("Xóa"),
      danger: true,
    });
    if (!ok) return false;
    setError("");
    const response = await fetch(`/api/admin/guides/${guide.id}`, { method: "DELETE" }).catch(() => null);
    if (!response?.ok) {
      setError(await errorOf(response, t("Không xóa được hồ sơ. Vui lòng thử lại.")));
      return false;
    }
    router.refresh();
    return true;
  };

  const save = async (next: GuideForm) => {
    const response = await fetch(
      editing?.mode === "edit" ? `/api/admin/guides/${editing.guide.id}` : "/api/admin/guides",
      {
        method: editing?.mode === "edit" ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      },
    ).catch(() => null);
    if (!response?.ok) return errorOf(response, t("Không lưu được hồ sơ. Vui lòng thử lại."));
    setEditing(null);
    router.refresh();
    return null;
  };

  const exportAll = async () => {
    if (exporting) return;
    setExporting(true);
    setError("");
    await exportGuidesXlsx(guides, t).catch(() => setError(t("Không xuất được file. Vui lòng thử lại.")));
    setExporting(false);
  };

  /** Đổi chỗ với hồ sơ liền trên (-1) hoặc liền dưới (+1). */
  const move = async (index: number, step: -1 | 1) => {
    const target = index + step;
    if (moving || target < 0 || target >= guides.length) return;
    const ids = guides.map((guide) => guide.id);
    [ids[index], ids[target]] = [ids[target], ids[index]];
    setMoving(true);
    setError("");
    const response = await fetch("/api/admin/guides", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids }),
    }).catch(() => null);
    setMoving(false);
    if (!response?.ok) {
      setError(await errorOf(response, t("Không đổi được thứ tự. Vui lòng thử lại.")));
      return;
    }
    router.refresh();
  };

  return (
    <>
      <AdminHeader title={t("Hướng dẫn viên")} mobileFab>
        <a href="/guides" target="_blank" rel="noopener" className={`${adminButtonClass("neutral")} max-lg:hidden!`}>
          {t("Xem trên website")}
        </a>
        <AdminButton icon="/images/admin/plus.svg" onClick={() => setEditing({ mode: "create" })}>
          {t("Thêm hướng dẫn viên")}
        </AdminButton>
      </AdminHeader>

      <div className="flex flex-col gap-4 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <SearchInput
            aria-label={t("Tìm hướng dẫn viên")}
            placeholder={t("Tìm theo tên hoặc khu vực")}
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            wrapperClassName="w-full sm:w-[360px]"
          />
          <div className="flex gap-2 max-sm:w-full max-sm:[&>*]:flex-1">
            <AdminButton variant="neutral" icon="/images/admin/file-plus.svg" onClick={() => setImporting(true)}>
              {t("Nhập Excel")}
            </AdminButton>
            <AdminButton
              variant="neutral"
              icon="/images/admin/download.svg"
              onClick={exportAll}
              disabled={exporting || guides.length === 0}
            >
              {t("Xuất Excel")}
            </AdminButton>
          </div>
        </div>

        {error && (
          <p role="alert" className="rounded-lg border border-[#c70a24]/30 bg-[#c70a24]/8 px-4 py-2.5 text-sm text-[#c70a24]">
            {error}
          </p>
        )}

        <div className="overflow-hidden rounded-xl bg-white shadow-card max-sm:-mx-4 max-sm:rounded-none">
          <div className="relative overflow-x-auto">
            <table className="w-full min-w-[860px] table-fixed font-roboto text-sm text-[#303030]">
              <thead className="bg-[#f7f7f7] leading-4">
                <tr className="h-10 border-b border-[#ebebeb]">
                  <th className={`${th} w-[96px]`}>{t("Thứ tự")}</th>
                  <th className={th}>{t("Hướng dẫn viên")}</th>
                  <th className={`${th} w-[22%]`}>{t("Ngôn ngữ")}</th>
                  <th className={`${th} w-[22%]`}>{t("Khu vực dẫn tour")}</th>
                  <th className={`${th} w-[120px]`}>{t("Trạng thái")}</th>
                  <th className={`${th} w-[96px]`}>
                    <span className="sr-only">{t("Thao tác")}</span>
                  </th>
                </tr>
              </thead>
              <tbody className="leading-5">
                {visible.map((guide) => {
                  const index = guides.indexOf(guide);
                  return (
                    <tr key={guide.id} className="h-[72px] border-b border-[#e3e3e3] last:border-b-0 hover:bg-black/2">
                      <td className={td}>
                        {query ? (
                          String(index + 1).padStart(2, "0")
                        ) : (
                          <div className="flex items-center gap-1">
                            <span className="w-6">{String(index + 1).padStart(2, "0")}</span>
                            <button
                              type="button"
                              aria-label={t("Đưa {name} lên trên", { name: guide.name })}
                              disabled={moving || index === 0}
                              onClick={() => move(index, -1)}
                              className="flex size-6 items-center justify-center rounded-md text-[#616161] hover:bg-[#f1f1f1] disabled:opacity-30"
                            >
                              ↑
                            </button>
                            <button
                              type="button"
                              aria-label={t("Đưa {name} xuống dưới", { name: guide.name })}
                              disabled={moving || index === guides.length - 1}
                              onClick={() => move(index, 1)}
                              className="flex size-6 items-center justify-center rounded-md text-[#616161] hover:bg-[#f1f1f1] disabled:opacity-30"
                            >
                              ↓
                            </button>
                          </div>
                        )}
                      </td>
                      <td className={td}>
                        <button
                          type="button"
                          onClick={() => setEditing({ mode: "edit", guide })}
                          className="flex w-full min-w-0 items-center gap-3 text-left"
                        >
                          <span className="relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#e3e3e3] text-xs font-semibold text-[#616161]">
                            {guide.photo ? (
                              <Image src={guide.photo} alt="" fill unoptimized sizes="44px" className="object-cover" />
                            ) : (
                              initials(guide.name)
                            )}
                          </span>
                          <span className="flex min-w-0 flex-col">
                            <span className="truncate font-semibold hover:underline">{guide.name}</span>
                            <span className="truncate text-xs text-[#616161]">
                              {guide.title || `/guides/${guide.slug}`}
                            </span>
                          </span>
                        </button>
                      </td>
                      <td className={`${td} truncate`}>{splitList(guide.languages).join(" · ") || "—"}</td>
                      <td className={`${td} truncate`}>{splitList(guide.regions).join(" · ") || "—"}</td>
                      <td className={td}>
                        {guide.visible ? <Badge tone="success">{t("Đang hiện")}</Badge> : <Badge>{t("Đang ẩn")}</Badge>}
                      </td>
                      <td className={td}>
                        <div className="flex items-center gap-4">
                          <button
                            type="button"
                            aria-label={t("Xóa {name}", { name: guide.name })}
                            onClick={() => remove(guide)}
                            className="transition-opacity hover:opacity-70"
                          >
                            <Image src="/images/admin/trash.svg" alt="" width={24} height={24} />
                          </button>
                          <button
                            type="button"
                            aria-label={t("Sửa {name}", { name: guide.name })}
                            onClick={() => setEditing({ mode: "edit", guide })}
                            className="transition-opacity hover:opacity-70"
                          >
                            <Image src="/images/admin/pencil.svg" alt="" width={24} height={24} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {visible.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-[#616161]">
                      {guides.length === 0
                        ? t("Chưa có hướng dẫn viên nào. Bấm \"Thêm hướng dẫn viên\" để tạo hồ sơ đầu tiên.")
                        : t("Không tìm thấy hướng dẫn viên phù hợp")}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {importing && <GuideImport onClose={() => setImporting(false)} onDone={() => router.refresh()} />}

      {editing && (
        <GuideModal
          key={editing.mode === "edit" ? editing.guide.id : "create"}
          guide={editing.mode === "edit" ? editing.guide : undefined}
          takenSlugs={guides.map((guide) => guide.slug)}
          onClose={() => setEditing(null)}
          onSave={save}
          onDelete={editing.mode === "edit" ? () => remove(editing.guide) : undefined}
        />
      )}
    </>
  );
}
