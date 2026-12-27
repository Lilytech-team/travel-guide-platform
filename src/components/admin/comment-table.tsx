"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { PAGE_SIZES } from "@/lib/admin/table";
import type { CommentRow } from "@/lib/comments/types";
import { postHref } from "@/lib/posts/types";
import { AdminButton, AdminHeader } from "./admin-header";
import { useAdminIntlLocale, useAdminT } from "./admin-locale";
import { useAdminSite } from "./admin-site";
import { Checkbox, SearchInput } from "./admin-ui";
import { useCan } from "./admin-user";
import { ApproveButtons, CheckIcon, ModerationBadge, StatusTabs, XIcon, type StatusFilter } from "./moderation-ui";
import { EyeIcon } from "./eye-icon";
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

const errorOf = async (response: Response | null, fallback: string) => {
  const result = await response?.json().catch(() => null);
  return typeof result?.error === "string" ? result.error : fallback;
};

type Change = { status: "approved" | "rejected" } | { hidden: boolean };

/**
 * Trang kiểm duyệt bình luận dưới bài viết. Bình luận mới chờ duyệt, chỉ hiện
 * công khai khi đã duyệt và không bị ẩn. Mỗi thao tác cần quyền tương ứng.
 */
export function CommentTable({ comments }: { comments: CommentRow[] }) {
  const t = useAdminT();
  const intlLocale = useAdminIntlLocale();
  const { timeZone } = useAdminSite();
  const dateFormat = useMemo(() => new Intl.DateTimeFormat(intlLocale, { ...DATE_OPTIONS, timeZone }), [intlLocale, timeZone]);
  const router = useRouter();
  const canApprove = useCan("comment.approve");
  const canHide = useCan("comment.hide");
  const canDelete = useCan("comment.delete");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(1);
  const [size, setSize] = useState<number>(PAGE_SIZES[0]);
  const [selected, setSelected] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const query = keyword.trim().toLowerCase();
  const filtered = comments.filter(
    (comment) =>
      (status === "all" || comment.status === status) &&
      (!query ||
        [comment.content, comment.userName, comment.postTitle].some((text) => text.toLowerCase().includes(query))),
  );
  const pageCount = Math.max(1, Math.ceil(filtered.length / size));
  const current = Math.min(page, pageCount);
  const visible = filtered.slice((current - 1) * size, current * size);
  const from = filtered.length === 0 ? 0 : (current - 1) * size + 1;
  const to = Math.min(current * size, filtered.length);

  // Bỏ chọn những dòng đã bị xóa ở nơi khác
  const chosen = selected.filter((id) => comments.some((comment) => comment.id === id));
  const allSelected = visible.length > 0 && visible.every((comment) => chosen.includes(comment.id));
  const someSelected = !allSelected && visible.some((comment) => chosen.includes(comment.id));
  const toggleAll = () => {
    const ids = visible.map((comment) => comment.id);
    setSelected(allSelected ? chosen.filter((id) => !ids.includes(id)) : [...new Set([...chosen, ...ids])]);
  };
  const toggleOne = (id: string) =>
    setSelected(chosen.includes(id) ? chosen.filter((item) => item !== id) : [...chosen, id]);

  const send = async (method: "PATCH" | "DELETE", ids: string[], change?: Change) => {
    if (busy || !ids.length) return;
    setBusy(true);
    setError("");
    const response = await fetch("/api/admin/comments", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids, ...change }),
    }).catch(() => null);
    setBusy(false);
    if (!response?.ok) {
      setError(await errorOf(response, t("Không cập nhật được bình luận. Vui lòng thử lại.")));
      return;
    }
    setSelected(chosen.filter((id) => !ids.includes(id)));
    router.refresh();
  };

  const remove = async (ids: string[]) => {
    const title = ids.length === 1 ? t("Xóa bình luận này?") : t("Xóa {n} bình luận đã chọn?", { n: ids.length });
    if (await askConfirm({ title, message: t("Thao tác này không thể hoàn tác."), confirmLabel: t("Xóa"), danger: true })) send("DELETE", ids);
  };

  return (
    <>
      <AdminHeader title={t("Quản lý bình luận")} />
      <StatusTabs
        label={t("Lọc bình luận theo trạng thái")}
        value={status}
        onChange={(next) => {
          setStatus(next);
          setPage(1);
        }}
        statuses={comments.map((comment) => comment.status)}
      />

      <div className="flex flex-col gap-4 p-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <SearchInput
            aria-label={t("Tìm bình luận")}
            placeholder={t("Tìm kiếm")}
            value={keyword}
            onChange={(e) => {
              setKeyword(e.target.value);
              setPage(1);
            }}
            wrapperClassName="w-full sm:w-[360px]"
          />
          <div className="flex flex-wrap items-center gap-4">
            {chosen.length > 0 && canApprove && (
              <>
                <AdminButton
                  variant="neutral"
                  disabled={busy}
                  onClick={() => send("PATCH", chosen, { status: "approved" })}
                  className="text-[#29845a]!"
                >
                  <CheckIcon size={20} />
                  {t("Duyệt {n}", { n: chosen.length })}
                </AdminButton>
                <AdminButton
                  variant="neutral"
                  disabled={busy}
                  onClick={() => send("PATCH", chosen, { status: "rejected" })}
                  className="text-[#8e0b21]!"
                >
                  <XIcon size={20} />
                  {t("Từ chối {n}", { n: chosen.length })}
                </AdminButton>
              </>
            )}
            {chosen.length > 0 && canHide && (
              <AdminButton variant="neutral" disabled={busy} onClick={() => send("PATCH", chosen, { hidden: true })}>
                <EyeIcon slashed />
                {t("Ẩn {n}", { n: chosen.length })}
              </AdminButton>
            )}
            {chosen.length > 0 && canDelete && (
              <AdminButton
                variant="neutral"
                icon="/images/admin/trash-red.svg"
                disabled={busy}
                onClick={() => remove(chosen)}
                className="text-[#c70a24]!"
              >
                {t("Xóa {n} bình luận", { n: chosen.length })}
              </AdminButton>
            )}
            <p className="text-sm leading-5 text-[#303030]">{t("Tổng bản ghi: {n}", { n: comments.length })}</p>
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
            <table className="w-full min-w-[1120px] table-fixed font-roboto text-sm text-[#303030]">
              <thead className="bg-[#f7f7f7] leading-4">
                <tr className="h-10 border-b border-[#ebebeb]">
                  <th className={`${th} w-[36%]`}>
                    <div className="flex items-center gap-4">
                      <Checkbox
                        checked={allSelected}
                        indeterminate={someSelected}
                        onChange={toggleAll}
                        label={t("Chọn tất cả bình luận trong trang")}
                      />
                      {t("Nội dung bình luận")}
                    </div>
                  </th>
                  <th className={`${th} w-[14%]`}>{t("Người bình luận")}</th>
                  <th className={th}>{t("Bài viết")}</th>
                  <th className={`${th} w-[150px]`}>{t("Thời gian")}</th>
                  <th className={`${th} w-[120px]`}>{t("Trạng thái")}</th>
                  <th className={`${th} w-[176px]`}>
                    <span className="sr-only">{t("Thao tác")}</span>
                  </th>
                </tr>
              </thead>
              <tbody className="leading-5">
                {visible.map((comment) => (
                  <tr key={comment.id} className="h-14 border-b border-[#e3e3e3] last:border-b-0 hover:bg-black/2">
                    <td className={td}>
                      <div className="flex items-center gap-4">
                        <Checkbox
                          checked={chosen.includes(comment.id)}
                          onChange={() => toggleOne(comment.id)}
                          label={t("Chọn bình luận của {name}", { name: comment.userName })}
                        />
                        <span className={`truncate ${comment.hidden ? "text-[#8a8a8a]" : ""}`} title={comment.content}>
                          {comment.content}
                        </span>
                        {comment.hidden && (
                          <span className="shrink-0 rounded-full bg-black/6 px-2 py-0.5 text-xs leading-[17px] text-[#616161]">
                            {t("Đã ẩn")}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className={`${td} truncate`}>{comment.userName}</td>
                    <td className={`${td} truncate`}>
                      <a
                        href={postHref(comment.postSlug)}
                        target="_blank"
                        rel="noreferrer"
                        title={comment.postTitle}
                        className="hover:text-[#005bd3] hover:underline"
                      >
                        {comment.postTitle}
                      </a>
                    </td>
                    <td className={td}>{dateFormat.format(new Date(comment.createdAt))}</td>
                    <td className={td}>
                      <ModerationBadge status={comment.status} />
                    </td>
                    <td className={td}>
                      <div className="flex items-center gap-4">
                        {canApprove && (
                          <ApproveButtons
                            status={comment.status}
                            name={t("bình luận của {name}", { name: comment.userName })}
                            disabled={busy}
                            onChange={(next) => send("PATCH", [comment.id], { status: next })}
                          />
                        )}
                        {canHide && (
                          <button
                            type="button"
                            aria-label={
                              comment.hidden
                                ? t("Hiện bình luận của {name}", { name: comment.userName })
                                : t("Ẩn bình luận của {name}", { name: comment.userName })
                            }
                            title={comment.hidden ? t("Hiện bình luận") : t("Ẩn bình luận")}
                            disabled={busy}
                            onClick={() => send("PATCH", [comment.id], { hidden: !comment.hidden })}
                            className="flex size-6 items-center justify-center text-[#616161] transition-opacity hover:opacity-70 disabled:opacity-40"
                          >
                            <EyeIcon slashed={!comment.hidden} />
                          </button>
                        )}
                        {canDelete && (
                          <button
                            type="button"
                            aria-label={t("Xóa bình luận của {name}", { name: comment.userName })}
                            disabled={busy}
                            onClick={() => remove([comment.id])}
                            className="transition-opacity hover:opacity-70 disabled:opacity-40"
                          >
                            <Image src="/images/admin/trash.svg" alt="" width={24} height={24} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {visible.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-[#616161]">
                      {comments.length === 0 ? t("Chưa có bình luận nào") : t("Không tìm thấy bình luận phù hợp")}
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
              <PageNav label={t("Phân trang bình luận")} page={current} pageCount={pageCount} onChange={setPage} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
