"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PAGE_SIZES } from "@/lib/admin/table";
import type { PostCategory, PostCategoryForm } from "@/lib/posts/types";
import { AdminButton, AdminHeader } from "./admin-header";
import { useAdminT } from "./admin-locale";
import { SearchInput } from "./admin-ui";
import { PostCategoryModal } from "./post-category-modal";
import { PageNav, PageSizeSelect } from "./table-pagination";
import { askConfirm } from "./confirm-dialog";

const th = "border-r border-[#e0e0e0] px-4 text-left font-semibold last:border-r-0";
const td = "border-r border-black/12 px-4 last:border-r-0";

type PostCategoryTableProps = {
  categories: PostCategory[];
  /** Ẩn nút xoá với vai trò không được xoá */
  canDelete: boolean;
};

/** Modal đang mở: tạo mới, hoặc sửa một dòng. */
type Editing = { mode: "create" } | { mode: "edit"; category: PostCategory } | null;

const errorOf = async (response: Response | null, fallback: string) => {
  const result = await response?.json().catch(() => null);
  return typeof result?.error === "string" ? result.error : fallback;
};

/** Trang chuyên mục bài viết. Tạo, sửa, xoá gọi API rồi tải lại danh sách. */
export function PostCategoryTable({ categories, canDelete }: PostCategoryTableProps) {
  const t = useAdminT();
  const router = useRouter();
  const [error, setError] = useState("");
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(1);
  const [size, setSize] = useState<number>(PAGE_SIZES[0]);
  const [editing, setEditing] = useState<Editing>(null);

  const query = keyword.trim().toLowerCase();
  // Giữ thứ tự gốc để cột Thứ tự không đổi khi lọc
  const numbered = categories.map((category, index) => ({ category, order: index + 1 }));
  const filtered = query
    ? numbered.filter(({ category }) => category.name.toLowerCase().includes(query) || category.slug.includes(query))
    : numbered;
  const pageCount = Math.max(1, Math.ceil(filtered.length / size));
  const current = Math.min(page, pageCount);
  const visible = filtered.slice((current - 1) * size, current * size);
  const from = filtered.length === 0 ? 0 : (current - 1) * size + 1;
  const to = Math.min(current * size, filtered.length);

  /** True khi đã xóa xong. */
  const remove = async (category: PostCategory) => {
    const count = category.postCount;
    const warning = count
      ? t("{count} bài viết đang thuộc chuyên mục này sẽ không còn chuyên mục.", { count })
      : undefined;
    const ok = await askConfirm({
      title: t("Xóa chuyên mục \"{name}\"?", { name: category.name }),
      message: warning,
      confirmLabel: t("Xóa"),
      danger: true,
    });
    if (!ok) return false;
    setError("");
    const response = await fetch(`/api/admin/post-categories/${category.id}`, { method: "DELETE" }).catch(() => null);
    if (!response?.ok) {
      setError(await errorOf(response, t("Không xóa được chuyên mục. Vui lòng thử lại.")));
      return false;
    }
    router.refresh();
    return true;
  };

  /** Lỗi để hiện trong modal, null khi đã lưu. */
  const save = async (next: PostCategoryForm) => {
    const response = await fetch(
      editing?.mode === "edit" ? `/api/admin/post-categories/${editing.category.id}` : "/api/admin/post-categories",
      {
        method: editing?.mode === "edit" ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      },
    ).catch(() => null);
    if (!response?.ok) return errorOf(response, t("Không lưu được chuyên mục. Vui lòng thử lại."));
    setEditing(null);
    router.refresh();
    return null;
  };

  return (
    <>
      <AdminHeader title={t("Quản lý chuyên mục")} mobileFab>
        <AdminButton icon="/images/admin/plus.svg" onClick={() => setEditing({ mode: "create" })}>
          {t("Tạo chuyên mục mới")}
        </AdminButton>
      </AdminHeader>

      <div className="flex flex-col gap-4 p-4">
        <SearchInput
          aria-label={t("Tìm chuyên mục")}
          placeholder={t("Tìm kiếm")}
          value={keyword}
          onChange={(e) => {
            setKeyword(e.target.value);
            setPage(1);
          }}
          wrapperClassName="w-full sm:w-[360px]"
        />

        {error && (
          <p
            role="alert"
            className="rounded-xl border border-[#d32f2f]/30 bg-[#d32f2f]/8 px-4 py-2.5 text-sm text-[#d32f2f]"
          >
            {error}
          </p>
        )}

        <div className="overflow-hidden rounded-2xl border border-black/12 bg-white max-sm:-mx-4 max-sm:rounded-none max-sm:border-x-0">
          <div className="relative overflow-x-auto">
            <table className="w-full min-w-[800px] table-fixed font-roboto text-sm text-black/90">
              <thead className="bg-[#f2f2f2] leading-[22px]">
                <tr className="h-14 border-b border-[#e0e0e0]">
                  <th className={`${th} w-[120px]`}>{t("Thứ tự")}</th>
                  <th className={th}>{t("Tên chuyên mục")}</th>
                  <th className={th}>{t("Số lượng bài viết")}</th>
                  <th className={th}>{t("Đường dẫn")}</th>
                  <th className={`${th} w-[100px]`}>
                    <span className="sr-only">{t("Thao tác")}</span>
                  </th>
                </tr>
              </thead>
              <tbody className="leading-5">
                {visible.map(({ category, order }) => (
                  <tr key={category.id} className="h-14 border-b border-black/12 last:border-b-0 hover:bg-black/2">
                    <td className={td}>{String(order).padStart(2, "0")}</td>
                    <td className={`${td} truncate`}>{category.name}</td>
                    <td className={td}>{category.postCount}</td>
                    <td className={`${td} truncate`}>/danh-muc/{category.slug}</td>
                    <td className={td}>
                      <div className="flex items-center gap-4">
                        {canDelete && (
                          <button
                            type="button"
                            aria-label={t("Xóa {name}", { name: category.name })}
                            onClick={() => remove(category)}
                            className="transition-opacity hover:opacity-70"
                          >
                            <Image src="/images/admin/trash.svg" alt="" width={24} height={24} />
                          </button>
                        )}
                        <button
                          type="button"
                          aria-label={t("Sửa {name}", { name: category.name })}
                          onClick={() => setEditing({ mode: "edit", category })}
                          className="transition-opacity hover:opacity-70"
                        >
                          <Image src="/images/admin/pencil.svg" alt="" width={24} height={24} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {visible.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-black/60">
                      {categories.length === 0 ? t("Chưa có chuyên mục nào") : t("Không tìm thấy chuyên mục phù hợp")}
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
              {t("Hiển thị từ {from} đến {to} trong {total} kết quả", { from, to, total: filtered.length })}
            </p>
            {/* Thiết kế ẩn phân trang khi chỉ có một trang; giữ chỗ để hai khối kia không xê dịch */}
            <div className={pageCount > 1 ? "" : "invisible"}>
              <PageNav label={t("Phân trang chuyên mục")} page={current} pageCount={pageCount} onChange={setPage} />
            </div>
          </div>
        </div>
      </div>

      {editing && (
        <PostCategoryModal
          key={editing.mode === "edit" ? editing.category.id : "create"}
          category={editing.mode === "edit" ? editing.category : undefined}
          takenSlugs={categories.map((category) => category.slug)}
          onClose={() => setEditing(null)}
          onSave={save}
          onDelete={editing.mode === "edit" && canDelete ? () => remove(editing.category) : undefined}
        />
      )}
    </>
  );
}
