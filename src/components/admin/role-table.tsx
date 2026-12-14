"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { PERMISSION_GROUPS } from "@/lib/auth/permission-catalog";
import { SYSTEM_ROLES } from "@/lib/auth/permissions";
import { PAGE_SIZES } from "@/lib/admin/table";
import type { RoleRow } from "@/lib/roles/types";
import { AdminButton, AdminHeader, adminButtonClass } from "./admin-header";
import { useAdminT } from "./admin-locale";
import { Checkbox } from "./admin-ui";
import { PageNav, PageSizeSelect } from "./table-pagination";
import { askConfirm, showAlert } from "./confirm-dialog";

const th = "border-r border-[#e0e0e0] px-4 text-left font-semibold last:border-r-0";
const td = "border-r border-[#e0e0e0] px-4 last:border-r-0";

type Tab = "roles" | "permissions";

const TABS: { value: Tab; label: string }[] = [
  { value: "roles", label: "Vai trò" },
  { value: "permissions", label: "Quyền hạn" },
];

const isSystem = (id: string) => (SYSTEM_ROLES as readonly string[]).includes(id);

// Tên, mô tả vai trò lấy từ DB: vai trò có sẵn (seed tiếng Việt) có bản dịch, vai trò tự tạo giữ nguyên.

/** Trang "Vai trò và quyền hạn": bảng vai trò và danh mục quyền hạn. */
export function RoleTable({ rows }: { rows: RoleRow[] }) {
  const t = useAdminT();
  const [tab, setTab] = useState<Tab>("roles");

  return (
    <>
      <AdminHeader title={t("Vai trò và quyền hạn")} mobileFab>
        <Link href="/admin/roles/new" className={adminButtonClass()}>
          <Image src="/images/admin/plus.svg" alt="" width={20} height={20} className="shrink-0" />
          {t("Tạo vai trò mới")}
        </Link>
      </AdminHeader>

      <div
        role="tablist"
        aria-label={t("Vai trò và quyền hạn")}
        className="flex gap-2 border-b border-black/12 bg-white px-4"
      >
        {TABS.map((item) => (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={tab === item.value}
            onClick={() => setTab(item.value)}
            className={`border-b-2 px-2 py-3 font-roboto text-sm leading-5 transition-colors ${
              tab === item.value
                ? "border-[#2563eb] font-medium text-black/90"
                : "border-transparent text-black/60 hover:text-black/90"
            }`}
          >
            {t(item.label)}
          </button>
        ))}
      </div>

      {tab === "roles" ? <RolesTab rows={rows} /> : <PermissionsTab />}
    </>
  );
}

function RolesTab({ rows }: { rows: RoleRow[] }) {
  const t = useAdminT();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [page, setPage] = useState(1);
  const [size, setSize] = useState<number>(PAGE_SIZES[0]);
  const [selected, setSelected] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  const pageCount = Math.max(1, Math.ceil(rows.length / size));
  // Xóa bớt dòng có thể làm trang hiện tại vượt quá số trang
  const current = Math.min(page, pageCount);
  const visible = rows.slice((current - 1) * size, current * size);
  const from = rows.length === 0 ? 0 : (current - 1) * size + 1;
  const to = Math.min(current * size, rows.length);

  // Vai trò hệ thống không xóa được nên cũng không chọn được
  const selectable = visible.filter((row) => !isSystem(row.id));
  const allSelected = selectable.length > 0 && selectable.every((row) => selected.includes(row.id));
  const someSelected = !allSelected && selectable.some((row) => selected.includes(row.id));
  const toggleAll = () => {
    const ids = selectable.map((row) => row.id);
    setSelected(allSelected ? selected.filter((id) => !ids.includes(id)) : [...new Set([...selected, ...ids])]);
  };
  const toggleOne = (id: string) =>
    setSelected(selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id]);

  const remove = async (targets: RoleRow[]) => {
    if (busy || !targets.length) return;
    const inUse = targets.filter((row) => row.memberCount > 0);
    if (inUse.length) {
      const names = inUse.map((row) => `"${t(row.name)}" (${row.memberCount})`).join(", ");
      void showAlert({
        title: t("Chưa xóa được vai trò"),
        message: t("Còn tài khoản đang mang vai trò {names}. Hãy đổi vai trò của họ trước khi xóa.", { names }),
      });
      return;
    }
    const title =
      targets.length === 1
        ? t('Xóa vai trò "{name}"?', { name: t(targets[0].name) })
        : t("Xóa {n} vai trò đã chọn?", { n: targets.length });
    if (!(await askConfirm({ title, message: t("Thao tác này không thể hoàn tác."), confirmLabel: t("Xóa"), danger: true }))) return;

    setBusy(true);
    const ids = targets.map((row) => row.id);
    const response =
      ids.length === 1
        ? await fetch(`/api/admin/roles/${ids[0]}`, { method: "DELETE" })
        : await fetch("/api/admin/roles", {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ids }),
          });
    setBusy(false);
    if (!response.ok) {
      const body = await response.json().catch(() => null);
      void showAlert({ title: t("Không xóa được vai trò"), message: body?.error ?? t("Vui lòng thử lại.") });
      return;
    }
    setSelected(selected.filter((id) => !ids.includes(id)));
    startTransition(() => router.refresh());
  };

  const selectedRows = rows.filter((row) => selected.includes(row.id));

  return (
    <div className="flex flex-col gap-4 p-4">
      <div className="flex min-h-10 flex-wrap items-center justify-between gap-4">
        {selectedRows.length > 0 ? (
          <AdminButton
            variant="neutral"
            icon="/images/admin/trash-red.svg"
            disabled={busy}
            onClick={() => remove(selectedRows)}
            className="text-[#d32f2f]!"
          >
            {t("Xóa {n} vai trò", { n: selectedRows.length })}
          </AdminButton>
        ) : (
          <span />
        )}
        <p className="text-sm leading-5 text-black/90">{t("Tổng bản ghi: {n}", { n: rows.length })}</p>
      </div>

      <div
        aria-busy={pending}
        className={`overflow-hidden rounded-2xl border border-black/12 bg-white max-sm:-mx-4 max-sm:rounded-none max-sm:border-x-0 transition-opacity ${pending ? "opacity-60" : ""}`}
      >
        <div className="relative overflow-x-auto">
          <table className="w-full min-w-[800px] table-fixed font-roboto text-sm text-black/90">
            <thead className="bg-[#f2f2f2] leading-[22px]">
              <tr className="h-14 border-b border-[#e0e0e0]">
                <th className={`${th} w-[34%]`}>
                  <div className="flex items-center gap-4">
                    <Checkbox
                      checked={allSelected}
                      indeterminate={someSelected}
                      onChange={toggleAll}
                      label={t("Chọn tất cả")}
                    />
                    {t("Tên vai trò")}
                  </div>
                </th>
                <th className={th}>{t("Mô tả vai trò")}</th>
                <th className={`${th} w-[100px]`}>
                  <span className="sr-only">{t("Thao tác")}</span>
                </th>
              </tr>
            </thead>
            <tbody className="leading-5">
              {visible.map((row) => (
                <tr key={row.id} className="h-14 border-b border-black/12 last:border-b-0 hover:bg-black/2">
                  <td className={td}>
                    <div className="flex min-w-0 items-center gap-4">
                      {isSystem(row.id) ? (
                        // Giữ thẳng hàng với các dòng có ô chọn
                        <span className="size-6 shrink-0" />
                      ) : (
                        <Checkbox
                          checked={selected.includes(row.id)}
                          onChange={() => toggleOne(row.id)}
                          label={t("Chọn {name}", { name: t(row.name) })}
                        />
                      )}
                      <span className="truncate">{t(row.name)}</span>
                      {row.memberCount > 0 && (
                        <span className="shrink-0 text-black/60">· {t("{n} tài khoản", { n: row.memberCount })}</span>
                      )}
                    </div>
                  </td>
                  <td className={`${td} truncate`} title={row.description ? t(row.description) : undefined}>
                    {(row.description && t(row.description)) || <span className="text-black/38">—</span>}
                  </td>
                  <td className={td}>
                    <div className="flex items-center gap-4">
                      {isSystem(row.id) ? (
                        <span className="size-6" />
                      ) : (
                        <button
                          type="button"
                          aria-label={t("Xóa {name}", { name: t(row.name) })}
                          disabled={busy}
                          onClick={() => remove([row])}
                          className="transition-opacity hover:opacity-70 disabled:opacity-40"
                        >
                          <Image src="/images/admin/trash.svg" alt="" width={24} height={24} />
                        </button>
                      )}
                      <Link
                        href={`/admin/roles/${row.id}`}
                        aria-label={t("Sửa {name}", { name: t(row.name) })}
                        className="transition-opacity hover:opacity-70"
                      >
                        <Image src="/images/admin/pencil.svg" alt="" width={24} height={24} />
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
              {visible.length === 0 && (
                <tr>
                  <td colSpan={3} className="py-10 text-center text-black/60">
                    {t("Chưa có vai trò nào")}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-black/12 px-4 py-3">
          <PageSizeSelect
            value={size}
            onChange={(next) => {
              setSize(next);
              setPage(1);
            }}
          />
          <p className="font-roboto text-sm leading-5 text-black/60">
            {t("Hiển thị từ {from} đến {to} trong {total} kết quả", { from, to, total: rows.length })}
          </p>
          {/* Thiết kế ẩn phân trang khi chỉ có một trang; giữ chỗ để hai khối kia không xê dịch */}
          <div className={pageCount > 1 ? "" : "invisible"}>
            <PageNav label={t("Phân trang vai trò")} page={current} pageCount={pageCount} onChange={setPage} />
          </div>
        </div>
      </div>
    </div>
  );
}

/** Danh mục quyền hạn, chỉ để xem; gán quyền ở trang sửa vai trò. */
function PermissionsTab() {
  const t = useAdminT();
  return (
    <div className="p-4">
      <div className="overflow-hidden rounded-2xl border border-black/12 bg-white max-sm:-mx-4 max-sm:rounded-none max-sm:border-x-0">
        <div className="relative overflow-x-auto">
          <table className="w-full min-w-[640px] table-fixed font-roboto text-sm text-black/90">
            <thead className="bg-[#f2f2f2] leading-[22px]">
              <tr className="h-14 border-b border-[#e0e0e0]">
                <th className={`${th} w-[40%]`}>{t("Tên quyền hạn")}</th>
                <th className={th}>{t("Mô tả vai trò")}</th>
              </tr>
            </thead>
            {PERMISSION_GROUPS.map((group) => (
              <tbody key={group.code} className="leading-5">
                <tr className="h-11 border-b border-black/12 bg-[#f2f2f2]">
                  <th colSpan={2} scope="colgroup" className="px-4 text-left font-semibold">
                    {group.code}. {t(group.title)}
                  </th>
                </tr>
                {group.items.map((item) => (
                  <tr key={item.key} className="h-14 border-b border-black/12 hover:bg-black/2">
                    <td className={td}>
                      {t(item.name)}
                      {"planned" in item && <PlannedBadge />}
                    </td>
                    <td className={td}>{t(item.description)}</td>
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </div>
      </div>
    </div>
  );
}

/** Quyền của chức năng chưa làm: gán được nhưng chưa chặn gì. */
export function PlannedBadge() {
  const t = useAdminT();
  return (
    <span
      title={t("Chức năng này chưa có, quyền được lưu để dùng sau")}
      className="ml-2 inline-block rounded-md bg-black/6 px-1.5 py-0.5 align-middle text-xs leading-4 font-normal text-black/60"
    >
      {t("Chưa áp dụng")}
    </span>
  );
}
