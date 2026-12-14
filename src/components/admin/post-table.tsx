"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PAGE_SIZES } from "@/lib/admin/table";
import { Select } from "@/components/ui/select";
import { POST_STATUS_CLASS, POST_STATUS_LABEL, type PostRow, type PostStatus } from "@/lib/posts/types";
import { adminButtonClass } from "./admin-header";
import { Checkbox, SearchInput } from "./admin-ui";
import { exportPostsXlsx } from "./post-xlsx";
import { PageNav, PageSizeSelect } from "./table-pagination";
import { askConfirm } from "./confirm-dialog";

const th = "border-r border-[#e0e0e0] px-4 text-left font-semibold last:border-r-0";
const td = "px-4";

const STATUS_OPTIONS = [
  { value: "", label: "Tất cả trạng thái" },
  ...Object.entries(POST_STATUS_LABEL).map(([value, label]) => ({ value, label })),
];

export function PostStatusBadge({ status }: { status: PostStatus }) {
  return (
    <span
      className={`inline-flex shrink-0 rounded-full border px-3 py-1 text-xs leading-[17px] font-medium ${POST_STATUS_CLASS[status]}`}
    >
      {POST_STATUS_LABEL[status]}
    </span>
  );
}

type StatProps = { label: string; value: string; note: string };

function Stat({ label, value, note }: StatProps) {
  return (
    <div className="flex min-w-0 flex-col gap-1 rounded-xl border border-black/12 bg-white p-4">
      <p className="text-xs leading-[17px] text-black/60">{label}</p>
      <p className="text-xl leading-[1.6] font-semibold text-black/90">{value}</p>
      <p className="truncate text-xs leading-[17px] text-black/38">{note}</p>
    </div>
  );
}

type PostTableProps = {
  posts: PostRow[];
  categoryCount: number;
  /** Ẩn nút xoá với vai trò không được xoá bài */
  canDelete: boolean;
  /** Hiện lối vào trang nhập Excel (trên mobile, desktop đã có nút ở header) */
  canImport: boolean;
};

/** Bảng bài viết. Lọc và phân trang ở trình duyệt, xoá gọi API rồi tải lại danh sách. */
export function PostTable({ posts, categoryCount, canDelete, canImport }: PostTableProps) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [keyword, setKeyword] = useState("");
  const [status, setStatus] = useState<PostStatus | "">("");
  const [page, setPage] = useState(1);
  const [size, setSize] = useState<number>(PAGE_SIZES[0]);
  const [selected, setSelected] = useState<string[]>([]);
  const [exporting, setExporting] = useState(false);

  const query = keyword.trim().toLowerCase();
  const filtered = posts.filter(
    (post) => (!status || post.status === status) && (!query || post.title.toLowerCase().includes(query)),
  );
  const pageCount = Math.max(1, Math.ceil(filtered.length / size));
  const current = Math.min(page, pageCount);
  const visible = filtered.slice((current - 1) * size, current * size);
  const from = filtered.length === 0 ? 0 : (current - 1) * size + 1;
  const to = Math.min(current * size, filtered.length);

  const latest = posts[0];
  const published = posts.filter((post) => post.status === "published").length;
  const pending = posts.filter((post) => post.status === "pending").length;

  const allSelected = visible.length > 0 && visible.every((post) => selected.includes(post.id));
  const someSelected = !allSelected && visible.some((post) => selected.includes(post.id));
  const toggleAll = () => {
    const ids = visible.map((post) => post.id);
    setSelected(allSelected ? selected.filter((id) => !ids.includes(id)) : [...new Set([...selected, ...ids])]);
  };
  const toggleOne = (id: string) =>
    setSelected(selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id]);

  // Bài đã bị xoá thì không còn trong danh sách chọn
  const chosen = selected.filter((id) => posts.some((post) => post.id === id));

  /** Xuất bài đang chọn; chưa chọn bài nào thì xuất tất cả bài đang lọc. */
  const exportXlsx = async () => {
    const ids = chosen.length ? chosen : filtered.map((post) => post.id);
    if (exporting || ids.length === 0) return;
    setError("");
    setExporting(true);
    const failure = await exportPostsXlsx(ids);
    setExporting(false);
    if (failure) setError(failure);
  };

  const remove = async (post: PostRow) => {
    if (!(await askConfirm({ title: `Xóa bài viết "${post.title}"?`, message: "Thao tác này không thể hoàn tác.", confirmLabel: "Xóa", danger: true }))) return;
    setError("");
    const response = await fetch(`/api/admin/posts/${post.id}`, { method: "DELETE" }).catch(() => null);
    if (!response?.ok) {
      const result = await response?.json().catch(() => null);
      setError(typeof result?.error === "string" ? result.error : "Không xóa được bài viết. Vui lòng thử lại.");
      return;
    }
    setSelected(selected.filter((id) => id !== post.id));
    router.refresh();
  };

  return (
    <>
      <div className="grid grid-cols-1 gap-[14px] px-4 pt-4 sm:grid-cols-3">
        <Stat label="Tổng bài viết" value={String(posts.length)} note={`${published} đang hiển thị${pending ? `, ${pending} chờ duyệt` : ""}`} />
        <Stat label="Chuyên mục" value={String(categoryCount)} note="Quản lý ở trang Chuyên mục" />
        <Stat label="Bài mới nhất" value={latest?.updatedAt.split(" ")[0] ?? "—"} note={latest?.title ?? "Chưa có bài viết"} />
      </div>

      <div className="flex flex-col gap-4 p-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex min-w-0 flex-1 items-center gap-4 sm:flex-none">
            <SearchInput
              aria-label="Tìm bài viết"
              placeholder="Tìm kiếm"
              value={keyword}
              onChange={(e) => {
                setKeyword(e.target.value);
                setPage(1);
              }}
              wrapperClassName="min-w-0 flex-1 sm:w-[360px] sm:flex-none"
            />
            <div className="w-[150px] shrink-0 sm:w-[170px]">
              <Select
                name="status"
                options={STATUS_OPTIONS}
                defaultValue=""
                size="filter"
                onChange={(value) => {
                  setStatus(value as PostStatus | "");
                  setPage(1);
                }}
              />
            </div>
          </div>
          <div className="flex items-center gap-3 max-sm:w-full sm:ml-auto">
            {chosen.length > 0 && (
              <p className="font-roboto text-sm leading-5 text-black/60 max-sm:flex-1">
                Đã chọn {chosen.length} ·{" "}
                <button type="button" onClick={() => setSelected([])} className="text-[#2563eb] hover:underline">
                  Bỏ chọn
                </button>
              </p>
            )}
            {canImport && (
              <Link href="/admin/posts/ai" className={`${adminButtonClass("outline")} lg:hidden max-sm:flex-1`}>
                <Image src="/images/admin/file-plus-blue.svg" alt="" width={20} height={20} />
                Viết bài AI
              </Link>
            )}
            <button
              type="button"
              onClick={exportXlsx}
              disabled={exporting || filtered.length === 0}
              className={`${adminButtonClass("neutral")} max-sm:flex-1`}
            >
              <Image src="/images/admin/download.svg" alt="" width={20} height={20} />
              {exporting ? "Đang xuất…" : chosen.length ? `Xuất Excel (${chosen.length})` : "Xuất Excel"}
            </button>
          </div>
        </div>

        {error && (
          <p role="alert" className="rounded-xl border border-[#d32f2f]/30 bg-[#d32f2f]/8 px-4 py-2.5 text-sm text-[#d32f2f]">
            {error}
          </p>
        )}

        <div className="overflow-hidden rounded-2xl border border-black/12 bg-white max-sm:-mx-4 max-sm:rounded-none max-sm:border-x-0">
          <div className="relative overflow-x-auto">
            <table className="w-full min-w-[1000px] table-fixed font-roboto text-sm text-black/90">
              <thead className="bg-[#f2f2f2] leading-[22px]">
                <tr className="h-14 border-b border-[#e0e0e0]">
                  <th className={`${th} w-[120px]`}>
                    <div className="flex items-center gap-4">
                      <Checkbox
                        checked={allSelected}
                        indeterminate={someSelected}
                        onChange={toggleAll}
                        label="Chọn tất cả"
                      />
                      Ảnh
                    </div>
                  </th>
                  <th className={th}>Tên bài viết</th>
                  <th className={`${th} w-[180px]`}>Chuyên mục</th>
                  <th className={`${th} w-[160px]`}>Trạng thái</th>
                  <th className={`${th} w-[180px]`}>Ngày cập nhật</th>
                  <th className={`${th} w-[100px]`}>
                    <span className="sr-only">Thao tác</span>
                  </th>
                </tr>
              </thead>
              <tbody className="leading-5">
                {visible.map((post) => (
                  <tr key={post.id} className="h-14 border-b border-black/12 last:border-b-0 hover:bg-black/2">
                    <td className={td}>
                      <div className="flex items-center gap-4">
                        <Checkbox
                          checked={selected.includes(post.id)}
                          onChange={() => toggleOne(post.id)}
                          label={`Chọn ${post.title}`}
                        />
                        {post.image ? (
                          <Image
                            src={post.image}
                            alt=""
                            width={40}
                            height={40}
                            unoptimized
                            className="size-10 rounded-lg object-cover"
                          />
                        ) : (
                          <span aria-hidden className="size-10 rounded-lg bg-black/4" />
                        )}
                      </div>
                    </td>
                    <td className={`${td} truncate`}>
                      <Link href={`/admin/posts/${post.id}`} className="hover:text-[#2563eb] hover:underline">
                        {post.title}
                      </Link>
                    </td>
                    <td className={td}>
                      {post.category ? (
                        <span className="inline-flex rounded-full border border-black/12 bg-[#f0f0f0] px-3 py-1 text-sm leading-5">
                          {post.category}
                        </span>
                      ) : (
                        <span className="text-black/38">Chưa có</span>
                      )}
                    </td>
                    <td className={td}>
                      <PostStatusBadge status={post.status} />
                    </td>
                    <td className={td}>{post.updatedAt}</td>
                    <td className={td}>
                      <div className="flex items-center gap-4">
                        {canDelete && (
                          <button
                            type="button"
                            aria-label={`Xóa ${post.title}`}
                            onClick={() => remove(post)}
                            className="transition-opacity hover:opacity-70"
                          >
                            <Image src="/images/admin/trash.svg" alt="" width={24} height={24} />
                          </button>
                        )}
                        <Link
                          href={`/admin/posts/${post.id}`}
                          aria-label={`Sửa ${post.title}`}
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
                    <td colSpan={6} className="py-10 text-center text-black/60">
                      {posts.length === 0 ? "Chưa có bài viết nào" : "Không tìm thấy bài viết phù hợp"}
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
              Hiển thị từ {from} đến {to} trong {filtered.length} kết quả
            </p>
            <PageNav label="Phân trang bài viết" page={current} pageCount={pageCount} onChange={setPage} />
          </div>
        </div>
      </div>
    </>
  );
}
