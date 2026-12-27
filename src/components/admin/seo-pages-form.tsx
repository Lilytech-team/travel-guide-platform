"use client";

import { useRouter } from "next/navigation";
import { useId, useRef, useState } from "react";
import {
  normalizeSeoPath,
  parseSeoPages,
  SEO_DESCRIPTION_MAX,
  SEO_TITLE_MAX,
  seoPagesError,
  type SeoPage,
} from "@/lib/site/seo-pages";
import { AdminButton, AdminHeader } from "./admin-header";
import { useAdminT } from "./admin-locale";
import { Card, Field, fieldClass, Switch } from "./admin-ui";
import { ImageUpload } from "./image-upload";

type Row = SeoPage & { id: number };

/** SEO riêng cho từng đường dẫn: tiêu đề, mô tả, ảnh chia sẻ, ẩn khỏi Google. */
export function SeoPagesForm({ initial }: { initial: SeoPage[] }) {
  const t = useAdminT();
  const router = useRouter();
  const formId = useId();
  const nextId = useRef(initial.length);
  const [rows, setRows] = useState<Row[]>(() => initial.map((item, id) => ({ ...item, id })));
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const change = (update: (rows: Row[]) => Row[]) => {
    setRows(update);
    setSaved(false);
  };
  const set = (id: number, patch: Partial<SeoPage>) =>
    change((prev) => prev.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  const add = () => {
    const id = nextId.current++;
    change((prev) => [{ id, path: "", title: "", description: "", image: "", noindex: false }, ...prev]);
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy || uploading) return;
    if (rows.some((row) => !normalizeSeoPath(row.path))) return setError(t("Đường dẫn phải bắt đầu bằng /."));
    const items = parseSeoPages(rows);
    const message = seoPagesError(items);
    if (message) return setError(t(message));

    setBusy(true);
    setError("");
    const response = await fetch("/api/admin/site/seo-pages", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items }),
    }).catch(() => null);
    setBusy(false);
    if (!response?.ok) {
      const body = await response?.json().catch(() => null);
      setError(typeof body?.error === "string" ? body.error : t("Không lưu được thay đổi. Vui lòng thử lại."));
      return;
    }
    // Hiện lại đường dẫn đã chuẩn hoá, vd. dán cả https://… thì còn "/blog"
    setRows((prev) => prev.map((row) => ({ ...row, path: normalizeSeoPath(row.path) || row.path })));
    setSaved(true);
    router.refresh();
  };

  return (
    <>
      <AdminHeader title={t("SEO từng trang")}>
        <AdminButton type="submit" form={formId} disabled={busy || uploading} icon="/images/admin/floppy.svg">
          {busy ? t("Đang lưu…") : t("Lưu lại")}
        </AdminButton>
      </AdminHeader>

      <form id={formId} onSubmit={onSubmit} noValidate className="mx-auto flex w-full max-w-[836px] flex-col gap-6 px-4 py-6">
        {error && (
          <p role="alert" className="rounded-lg border border-[#c70a24]/30 bg-[#c70a24]/8 px-4 py-2.5 text-sm text-[#c70a24]">
            {error}
          </p>
        )}
        {saved && (
          <p role="status" className="rounded-lg border border-[#29845a]/30 bg-[#29845a]/8 px-4 py-2.5 text-sm text-[#29845a]">
            {t("Đã lưu. Nội dung mới đã hiện trên website.")}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="max-w-[560px] text-sm leading-5 text-[#616161]">
            {t("Đặt tiêu đề, mô tả, ảnh chia sẻ riêng cho từng đường dẫn. Ô để trống thì giữ nội dung website tự tạo.")}
          </p>
          <button
            type="button"
            onClick={add}
            className="h-10 rounded-lg border border-[#e3e3e3] bg-white px-4 text-sm font-medium text-[#005bd3] hover:bg-[#f7f7f7]"
          >
            {t("Thêm đường dẫn")}
          </button>
        </div>

        {rows.length === 0 && (
          <p className="py-10 text-center text-sm text-[#616161]">{t("Chưa có đường dẫn nào có SEO riêng")}</p>
        )}

        {rows.map((row) => {
          const id = `${formId}-${row.id}`;
          return (
            <Card
              key={row.id}
              title={row.path || t("Đường dẫn mới")}
              action={
                <button
                  type="button"
                  onClick={() => change((prev) => prev.filter((item) => item.id !== row.id))}
                  className="text-sm font-medium text-[#c70a24] hover:underline"
                >
                  {t("Xóa")}
                </button>
              }
            >
              <Field
                label={t("Đường dẫn trang")}
                htmlFor={`${id}-path`}
                required
                hint={t("Vd. /blog, /guides hoặc /sr/blog cho bản tiếng Serbia. Có thể dán cả địa chỉ trang.")}
              >
                <input
                  id={`${id}-path`}
                  value={row.path}
                  onChange={(e) => set(row.id, { path: e.target.value })}
                  placeholder="/blog"
                  className={`${fieldClass} h-14`}
                />
              </Field>
              <Field label={t("Tiêu đề SEO")} htmlFor={`${id}-title`}>
                <input
                  id={`${id}-title`}
                  value={row.title}
                  maxLength={SEO_TITLE_MAX}
                  onChange={(e) => set(row.id, { title: e.target.value })}
                  className={`${fieldClass} h-14`}
                />
              </Field>
              <Field label={t("Mô tả SEO")} htmlFor={`${id}-description`}>
                <textarea
                  id={`${id}-description`}
                  value={row.description}
                  maxLength={SEO_DESCRIPTION_MAX}
                  rows={3}
                  onChange={(e) => set(row.id, { description: e.target.value })}
                  className={`${fieldClass} h-auto min-h-[104px] resize-y py-3.5`}
                />
              </Field>
              <Field label={t("Ảnh chia sẻ")}>
                <ImageUpload
                  value={row.image || null}
                  onChange={(url) => set(row.id, { image: url ?? "" })}
                  onUploading={setUploading}
                  onError={setError}
                  alt={t("Ảnh chia sẻ")}
                />
              </Field>
              <div className="flex items-start justify-between gap-4">
                <div className="flex flex-col gap-1">
                  <span className="text-base leading-6 font-bold text-[#303030]">{t("Ẩn khỏi Google (noindex)")}</span>
                  <p className="text-xs leading-[17px] text-[#616161]">
                    {t("Trang vẫn mở được nhưng không hiện trên công cụ tìm kiếm và sitemap.")}
                  </p>
                </div>
                <Switch
                  checked={row.noindex}
                  onChange={(on) => set(row.id, { noindex: on })}
                  label={t("Ẩn khỏi Google (noindex)")}
                />
              </div>
            </Card>
          );
        })}
      </form>
    </>
  );
}
