"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import type { FeaturedPostOption } from "@/lib/posts/featured";
import { POST_STATUS_CLASS, POST_STATUS_LABEL } from "@/lib/posts/types";
import { AdminButton, AdminHeader } from "./admin-header";
import { useAdminT } from "./admin-locale";
import { Card, SearchInput } from "./admin-ui";
import { DragHandle, useSortable } from "./sortable";

/** Giữ bằng MAX_FEATURED_POSTS trong lib/posts/featured (file đó dùng database nên không import vào client). */
const MAX = 10;

type Row = { key: number; id: string };

/** Trên mobile nút lưu thành chữ xanh ở thanh tiêu đề */
const SAVE_BUTTON_MOBILE =
  "max-lg:h-auto max-lg:bg-transparent max-lg:px-1 max-lg:text-[#005bd3] max-lg:hover:bg-transparent max-lg:[&>img]:hidden";

const dateFormat = (value: string) => value.split("-").reverse().join("/");

function Thumb({ src }: { src: string | null }) {
  return (
    <div className="relative h-12 w-[72px] shrink-0 overflow-hidden rounded-lg bg-[#f1f1f1]">
      {src && <Image src={src} alt="" fill sizes="72px" className="object-cover" />}
    </div>
  );
}

function StatusBadge({ option }: { option: FeaturedPostOption }) {
  const t = useAdminT();
  return (
    <span
      className={`rounded-full border px-2 py-0.5 text-xs leading-[17px] whitespace-nowrap ${POST_STATUS_CLASS[option.status]}`}
    >
      {t(POST_STATUS_LABEL[option.status])}
    </span>
  );
}

export function FeaturedPostsForm({ options, initial }: { options: FeaturedPostOption[]; initial: string[] }) {
  const t = useAdminT();
  const router = useRouter();
  const [rows, setRows] = useState<Row[]>(() => initial.map((id, key) => ({ key, id })));
  const [nextKey, setNextKey] = useState(initial.length);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const { rowProps, handleProps } = useSortable(rows, (update) => {
    setRows(update);
    setSaved(false);
  });

  const byId = useMemo(() => new Map(options.map((option) => [option.id, option])), [options]);
  const chosen = new Set(rows.map((row) => row.id));
  const full = rows.length >= MAX;
  const needle = query.trim().toLowerCase();
  const candidates = options
    .filter((option) => !chosen.has(option.id) && (!needle || option.title.toLowerCase().includes(needle)))
    .slice(0, 30);

  const add = (id: string) => {
    if (full) return;
    setRows((current) => [...current, { key: nextKey, id }]);
    setNextKey((key) => key + 1);
    setSaved(false);
  };
  const remove = (key: number) => {
    setRows((current) => current.filter((row) => row.key !== key));
    setSaved(false);
  };

  const save = async () => {
    if (busy) return;
    setBusy(true);
    setError("");
    const response = await fetch("/api/admin/featured-posts", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ postIds: rows.map((row) => row.id) }),
    }).catch(() => null);
    setBusy(false);
    if (!response?.ok) {
      const body = await response?.json().catch(() => null);
      setError(typeof body?.error === "string" ? body.error : t("Không lưu được thay đổi. Vui lòng thử lại."));
      return;
    }
    setSaved(true);
    router.refresh();
  };

  return (
    <>
      <AdminHeader
        title={t("Bài viết nổi bật")}
        subtitle={t("Chọn và sắp thứ tự bài hiện ở khung “Bài viết nổi bật” trên trang chủ và trang bài viết.")}
      >
        <AdminButton onClick={save} disabled={busy} icon="/images/admin/floppy.svg" className={SAVE_BUTTON_MOBILE}>
          {busy ? t("Đang lưu…") : t("Lưu lại")}
        </AdminButton>
      </AdminHeader>

      <div className="mx-auto flex w-full max-w-[836px] flex-col gap-6 px-4 py-6 font-roboto">
        {error && (
          <p role="alert" className="rounded-lg border border-[#c70a24]/30 bg-[#c70a24]/8 px-4 py-2.5 text-sm text-[#c70a24]">
            {error}
          </p>
        )}
        {saved && (
          <p role="status" className="rounded-lg border border-[#29845a]/30 bg-[#29845a]/8 px-4 py-2.5 text-sm text-[#29845a]">
            {t("Đã lưu. Danh sách mới đã hiện trên website.")}
          </p>
        )}

        <Card
          title={t("Bài đã chọn ({count}/{max})", { count: rows.length, max: MAX })}
          subtitle={t("Kéo tay nắm để đổi thứ tự. Bài chưa xuất bản sẽ chỉ hiện khi được xuất bản.")}
        >
          {rows.length === 0 ? (
            <p className="rounded-lg bg-[#f7f7f7] p-6 text-center text-sm text-[#616161]">
              {t("Chưa chọn bài nào — website đang tự hiện 5 bài mới đăng nhất.")}
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {rows.map((row, index) => {
                const option = byId.get(row.id);
                if (!option) return null;
                const props = rowProps(row.key);
                return (
                  <li
                    key={row.key}
                    {...props}
                    className={`flex items-center gap-3 rounded-lg border border-[#e3e3e3] bg-white p-2 pr-3 ${props.className}`}
                  >
                    <DragHandle {...handleProps(row.key)} />
                    <span className="w-5 shrink-0 text-center text-sm text-[#616161]">{index + 1}</span>
                    <Thumb src={option.image} />
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <p className="line-clamp-2 text-sm leading-5 text-[#303030]">{option.title}</p>
                      <div className="flex items-center gap-2 text-xs text-[#616161]">
                        <StatusBadge option={option} />
                        {dateFormat(option.publishedAt)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => remove(row.key)}
                      aria-label={t("Bỏ {title}", { title: option.title })}
                      className="shrink-0 rounded-lg p-1 transition-colors hover:bg-[#f1f1f1]"
                    >
                      <Image src="/images/admin/trash.svg" alt="" width={20} height={20} />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <Card
          title={t("Thêm bài viết")}
          subtitle={full ? t("Đã đủ {max} bài. Bỏ bớt bài để thêm bài khác.", { max: MAX }) : undefined}
        >
          <SearchInput
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("Tìm theo tiêu đề bài viết")}
          />
          {candidates.length === 0 ? (
            <p className="p-4 text-center text-sm text-[#616161]">{t("Không có bài viết phù hợp.")}</p>
          ) : (
            <ul className="flex max-h-[480px] flex-col overflow-y-auto">
              {candidates.map((option) => (
                <li key={option.id} className="flex items-center gap-3 border-b border-black/8 py-2 last:border-b-0">
                  <Thumb src={option.image} />
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <p className="line-clamp-2 text-sm leading-5 text-[#303030]">{option.title}</p>
                    <div className="flex items-center gap-2 text-xs text-[#616161]">
                      <StatusBadge option={option} />
                      {dateFormat(option.publishedAt)}
                    </div>
                  </div>
                  <AdminButton variant="outline" disabled={full} onClick={() => add(option.id)} className="h-8 shrink-0">
                    {t("Thêm")}
                  </AdminButton>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
