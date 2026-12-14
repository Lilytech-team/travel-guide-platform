"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Select } from "@/components/ui/select";
import { PAGE_SIZES } from "@/lib/admin/table";
import type { Role } from "@/lib/roles/types";
import {
  ACCOUNT_SORTS,
  sortAccounts,
  type AccountInput,
  type AccountKind,
  type AccountRow,
  type AccountSort,
} from "@/lib/users/types";
import { AccountAvatar } from "./account-avatar";
import { AccountModal } from "./account-modal";
import { AdminButton, AdminHeader, mobileFabClass } from "./admin-header";
import { useAdminT } from "./admin-locale";
import { useAdminUser } from "./admin-user";
import { Checkbox, SearchInput } from "./admin-ui";
import { PageNav, PageSizeSelect } from "./table-pagination";
import { askConfirm } from "./confirm-dialog";

const th = "border-r border-[#e0e0e0] px-4 text-left font-semibold last:border-r-0";
const td = "border-r border-black/12 px-4 last:border-r-0";

const TABS: { kind: AccountKind; label: string; href: string }[] = [
  { kind: "user", label: "Người dùng", href: "/admin/users" },
  { kind: "staff", label: "Nhân sự hệ thống", href: "/admin/users/staff" },
];

/** Modal đang mở: tạo mới, hoặc sửa một tài khoản. */
type Editing = { mode: "create" } | { mode: "edit"; account: AccountRow } | null;

const errorOf = async (response: Response | null, fallback: string) => {
  const result = await response?.json().catch(() => null);
  return typeof result?.error === "string" ? result.error : fallback;
};

/** Trang người dùng và nhân sự; hai tab dùng chung tìm kiếm, sắp xếp và modal. */
/** `roles`: vai trò nhân sự (không có "user"), theo thứ tự hiển thị. */
export function AccountPage({ kind, accounts, roles }: { kind: AccountKind; accounts: AccountRow[]; roles: Role[] }) {
  const t = useAdminT();
  const router = useRouter();
  const me = useAdminUser();
  const [error, setError] = useState("");
  const [keyword, setKeyword] = useState("");
  const [sort, setSort] = useState<AccountSort | "">("");
  const [editing, setEditing] = useState<Editing>(null);

  const query = keyword.trim().toLowerCase();
  const filtered = sortAccounts(
    query
      ? accounts.filter(
          (account) => account.name.toLowerCase().includes(query) || account.email.toLowerCase().includes(query),
        )
      : accounts,
    sort,
  );

  /** True khi đã xóa xong. */
  const remove = async (account: AccountRow) => {
    const title = kind === "user" ? t('Xóa người dùng "{name}"?', { name: account.name }) : t('Xóa nhân sự "{name}"?', { name: account.name });
    const posts = account.postCount
      ? t("{n} bài viết đứng tên người này sẽ được giữ lại.", { n: account.postCount })
      : undefined;
    if (!(await askConfirm({ title, message: posts, confirmLabel: t("Xóa"), danger: true }))) return false;
    setError("");
    const response = await fetch(`/api/admin/users/${account.id}`, { method: "DELETE" }).catch(() => null);
    if (!response?.ok) {
      setError(await errorOf(response, t("Không xóa được tài khoản. Vui lòng thử lại.")));
      return false;
    }
    router.refresh();
    return true;
  };

  /** Lỗi để hiện trong modal, null khi đã lưu. */
  const save = async (next: AccountInput) => {
    const response = await fetch(
      editing?.mode === "edit" ? `/api/admin/users/${editing.account.id}` : "/api/admin/users",
      {
        method: editing?.mode === "edit" ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      },
    ).catch(() => null);
    if (!response?.ok) return errorOf(response, t("Không lưu được tài khoản. Vui lòng thử lại."));
    setEditing(null);
    router.refresh();
    return null;
  };

  const actions = (account: AccountRow) => (
    <div className="flex items-center gap-4">
      {/* Không cho tự xóa mình */}
      <button
        type="button"
        aria-label={t("Xóa {name}", { name: account.name })}
        disabled={account.id === me?.id}
        onClick={() => remove(account)}
        className="transition-opacity hover:opacity-70 disabled:cursor-not-allowed disabled:opacity-30"
      >
        <Image src="/images/admin/trash.svg" alt="" width={24} height={24} />
      </button>
      <button
        type="button"
        aria-label={t("Sửa {name}", { name: account.name })}
        onClick={() => setEditing({ mode: "edit", account })}
        className="transition-opacity hover:opacity-70"
      >
        <Image src="/images/admin/pencil.svg" alt="" width={24} height={24} />
      </button>
    </div>
  );

  return (
    <>
      <AdminHeader title={t("Quản lý người dùng và nhân sự")} />

      <nav aria-label={t("Loại tài khoản")} className="flex gap-2 border-b border-black/12 bg-white px-4">
        {TABS.map((tab) => (
          <Link
            key={tab.kind}
            href={tab.href}
            aria-current={tab.kind === kind ? "page" : undefined}
            className={`border-b-2 px-2 py-3 font-roboto text-sm leading-5 transition-colors ${
              tab.kind === kind
                ? "border-[#2563eb] font-medium text-black/90"
                : "border-transparent text-black/60 hover:text-black/90"
            }`}
          >
            {t(tab.label)}
          </Link>
        ))}
      </nav>

      <div className="flex flex-col gap-4 p-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex w-full items-center gap-4 sm:w-auto">
            <SearchInput
              aria-label={kind === "user" ? t("Tìm người dùng") : t("Tìm nhân sự")}
              placeholder={t("Tìm kiếm")}
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              wrapperClassName="min-w-0 flex-1 sm:w-[360px] sm:flex-none"
            />
            <div className="w-[140px] shrink-0">
              <Select
                name="sort"
                options={Object.entries(ACCOUNT_SORTS).map(([value, label]) => ({ value, label: t(label) }))}
                placeholder={t("Sắp xếp theo")}
                size="filter"
                onChange={(value) => setSort(value as AccountSort)}
              />
            </div>
          </div>
          <div className="flex items-center gap-4">
            <p className="text-sm leading-5 text-black/90">{t("Tổng bản ghi: {n}", { n: accounts.length })}</p>
            <AdminButton
              icon="/images/admin/plus.svg"
              onClick={() => setEditing({ mode: "create" })}
              className={mobileFabClass}
            >
              {kind === "user" ? t("Tạo người dùng mới") : t("Tạo nhân sự mới")}
            </AdminButton>
          </div>
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-xl border border-[#d32f2f]/30 bg-[#d32f2f]/8 px-4 py-2.5 text-sm text-[#d32f2f]"
          >
            {error}
          </p>
        )}

        {kind === "user" ? (
          <UserTable
            // Đổi từ khóa hoặc cách sắp xếp thì về trang đầu
            key={`${query}|${sort}`}
            accounts={filtered}
            empty={accounts.length === 0 ? t("Chưa có người dùng nào") : t("Không tìm thấy người dùng phù hợp")}
            actions={actions}
          />
        ) : (
          <StaffGroups roles={roles} accounts={filtered} searching={Boolean(query)} actions={actions} />
        )}
      </div>

      {editing && (
        <AccountModal
          roles={roles}
          key={editing.mode === "edit" ? editing.account.id : "create"}
          kind={kind}
          account={editing.mode === "edit" ? editing.account : undefined}
          isSelf={editing.mode === "edit" && editing.account.id === me?.id}
          onClose={() => setEditing(null)}
          onSave={save}
          onDelete={
            editing.mode === "edit" && editing.account.id !== me?.id ? () => remove(editing.account) : undefined
          }
        />
      )}
    </>
  );
}

type ListProps = {
  accounts: AccountRow[];
  actions: (account: AccountRow) => React.ReactNode;
};

function UserTable({ accounts, empty, actions }: ListProps & { empty: string }) {
  const t = useAdminT();
  const [page, setPage] = useState(1);
  const [size, setSize] = useState<number>(PAGE_SIZES[0]);
  const [selected, setSelected] = useState<string[]>([]);

  const pageCount = Math.max(1, Math.ceil(accounts.length / size));
  const current = Math.min(page, pageCount);
  const visible = accounts.slice((current - 1) * size, current * size);
  const from = accounts.length === 0 ? 0 : (current - 1) * size + 1;
  const to = Math.min(current * size, accounts.length);

  const allSelected = visible.length > 0 && visible.every((account) => selected.includes(account.id));
  const someSelected = !allSelected && visible.some((account) => selected.includes(account.id));
  const toggleAll = () => {
    const ids = visible.map((account) => account.id);
    setSelected(allSelected ? selected.filter((id) => !ids.includes(id)) : [...new Set([...selected, ...ids])]);
  };
  const toggleOne = (id: string) =>
    setSelected(selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id]);

  return (
    <div className="overflow-hidden rounded-2xl border border-black/12 bg-white max-sm:-mx-4 max-sm:rounded-none max-sm:border-x-0">
      <div className="relative overflow-x-auto">
        <table className="w-full min-w-[900px] table-fixed font-roboto text-sm text-black/90">
          <thead className="bg-[#f2f2f2] leading-[22px]">
            <tr className="h-14 border-b border-[#e0e0e0]">
              <th className={`${th} w-[120px]`}>
                <div className="flex items-center gap-4">
                  <Checkbox
                    checked={allSelected}
                    indeterminate={someSelected}
                    onChange={toggleAll}
                    label={t("Chọn tất cả người dùng trong trang")}
                  />
                  {t("Ảnh")}
                </div>
              </th>
              <th className={th}>{t("Tên người dùng")}</th>
              <th className={th}>{t("Quốc gia")}</th>
              <th className={th}>{t("Số bình luận")}</th>
              <th className={th}>{t("Email")}</th>
              <th className={`${th} w-[100px]`}>
                <span className="sr-only">{t("Thao tác")}</span>
              </th>
            </tr>
          </thead>
          <tbody className="leading-5">
            {visible.map((account) => (
              <tr key={account.id} className="h-14 border-b border-black/12 last:border-b-0 hover:bg-black/2">
                <td className={td}>
                  <div className="flex items-center gap-4">
                    <Checkbox
                      checked={selected.includes(account.id)}
                      onChange={() => toggleOne(account.id)}
                      label={t("Chọn {name}", { name: account.name })}
                    />
                    <AccountAvatar name={account.name} image={account.image} />
                  </div>
                </td>
                <td className={`${td} truncate`}>{account.name}</td>
                <td className={`${td} truncate`}>{account.country ?? "—"}</td>
                <td className={td}>{account.commentCount}</td>
                <td className={`${td} truncate`}>{account.email}</td>
                <td className={td}>{actions(account)}</td>
              </tr>
            ))}
            {visible.length === 0 && (
              <tr>
                <td colSpan={6} className="py-10 text-center text-black/60">
                  {empty}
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
          {t("Hiển thị từ {from} đến {to} trong {total} kết quả", { from, to, total: accounts.length })}
        </p>
        {/* Thiết kế ẩn phân trang khi chỉ có một trang; giữ chỗ để hai khối kia không xê dịch */}
        <div className={pageCount > 1 ? "" : "invisible"}>
          <PageNav label={t("Phân trang người dùng")} page={current} pageCount={pageCount} onChange={setPage} />
        </div>
      </div>
    </div>
  );
}

/** Nhân sự chia theo vai trò; khi đang tìm thì ẩn nhóm không có kết quả. */
function StaffGroups({ roles, accounts, searching, actions }: ListProps & { roles: Role[]; searching: boolean }) {
  const t = useAdminT();
  const groups = roles
    .map((role) => ({
      role,
      members: accounts.filter((account) => account.role === role.id),
    }))
    .filter((group) => !searching || group.members.length);

  if (!groups.length) {
    return <p className="py-10 text-center font-roboto text-sm text-black/60">{t("Không tìm thấy nhân sự phù hợp")}</p>;
  }

  return groups.map(({ role, members }) => (
    <section
      key={role.id}
      aria-labelledby={`staff-${role.id}`}
      className="overflow-hidden rounded-2xl border border-black/12 bg-white font-roboto"
    >
      <header className="border-b border-black/12 p-4">
        <h2 id={`staff-${role.id}`} className="text-base leading-6 font-semibold text-black/90">
          {t(role.name)} ({members.length})
        </h2>
        {role.description && <p className="mt-1 text-sm leading-5 text-black/60">{t(role.description)}</p>}
      </header>
      <ul>
        {members.map((account) => (
          <li
            key={account.id}
            className="flex items-center gap-4 border-b border-black/12 px-4 py-4 last:border-b-0 hover:bg-black/2"
          >
            <AccountAvatar name={account.name} image={account.image} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm leading-5 font-semibold text-black/90">{account.name}</p>
              <p className="truncate text-sm leading-5 text-black/60">
                {t("{n} bài viết", { n: account.postCount })} · {account.email}
              </p>
            </div>
            {actions(account)}
          </li>
        ))}
        {members.length === 0 && <li className="px-4 py-4 text-sm leading-5 text-black/60">{t("Chưa có nhân sự")}</li>}
      </ul>
    </section>
  ));
}
