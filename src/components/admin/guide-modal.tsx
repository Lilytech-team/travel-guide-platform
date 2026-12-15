"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { MAX_GUIDE_BIO, MAX_GUIDE_SUMMARY, type Guide, type GuideForm } from "@/lib/guides/types";
import { toSlug } from "@/lib/slug";
import { AdminButton } from "./admin-header";
import { useAdminT } from "./admin-locale";
import { Field, Switch, fieldClass } from "./admin-ui";
import { DropZone, uploadMedia } from "./editor-modals";
import { useModalExit } from "./use-modal-exit";

type GuideModalProps = {
  /** Không có thì là tạo mới */
  guide?: Guide;
  /** Đường dẫn đã dùng, để báo trùng trước khi gửi */
  takenSlugs: string[];
  onClose: () => void;
  /** Lưu lên máy chủ; trả về lỗi để hiện trong modal, null khi đã lưu */
  onSave: (guide: GuideForm) => Promise<string | null>;
  /** Chỉ có khi sửa; trả về true khi đã xóa */
  onDelete?: () => Promise<boolean>;
};

const EMPTY: GuideForm = {
  slug: "",
  name: "",
  photo: "",
  title: "",
  languages: "",
  regions: "",
  experienceYears: null,
  summary: "",
  bio: "",
  visible: true,
  titleEn: "",
  languagesEn: "",
  regionsEn: "",
  summaryEn: "",
  bioEn: "",
};

type TextKey = Exclude<keyof GuideForm, "experienceYears" | "visible">;

/** Modal tạo / sửa hồ sơ hướng dẫn viên; cột trái tiếng Việt, cột phải tiếng Anh. */
export function GuideModal({ guide, takenSlugs, onClose, onSave, onDelete }: GuideModalProps) {
  const t = useAdminT();
  const editing = Boolean(guide);
  // Modal chỉ sửa các trường của form; id nằm ở URL API
  const [form, setForm] = useState<GuideForm>(() => ({ ...EMPTY, ...guide }));
  const [years, setYears] = useState(guide?.experienceYears?.toString() ?? "");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  const set = (key: TextKey) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((current) => ({ ...current, [key]: e.target.value }));
  const finalSlug = toSlug(form.slug || form.name);

  const pickImage = async (file: File) => {
    setUploading(true);
    setError(null);
    try {
      const url = await uploadMedia(file, t);
      setForm((current) => ({ ...current, photo: url }));
    } catch (e) {
      setError(e instanceof Error ? e.message : t("Không tải được ảnh lên."));
    } finally {
      setUploading(false);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || uploading) return;
    if (!form.name.trim()) {
      setError(t("Hướng dẫn viên cần có tên."));
      return;
    }
    if (!finalSlug) {
      setError(t("Đường dẫn không hợp lệ."));
      return;
    }
    if (finalSlug !== guide?.slug && takenSlugs.includes(finalSlug)) {
      setError(t("Đường dẫn /huong-dan-vien/{slug} đã được dùng cho hướng dẫn viên khác.", { slug: finalSlug }));
      return;
    }
    const experienceYears = years.trim() === "" ? null : Number(years);
    if (experienceYears !== null && (!Number.isInteger(experienceYears) || experienceYears < 0 || experienceYears > 60)) {
      setError(t("Số năm kinh nghiệm phải từ 0 đến 60."));
      return;
    }
    setBusy(true);
    setError(null);
    const failure = await onSave({ ...form, slug: finalSlug, experienceYears });
    setBusy(false);
    if (failure) setError(failure);
  };

  const remove = async () => {
    if (!onDelete || busy) return;
    setBusy(true);
    const removed = await onDelete();
    setBusy(false);
    if (removed) onClose();
  };

  const pair = (
    key: TextKey,
    keyEn: TextKey,
    label: string,
    options: { hint?: string; placeholder?: string; rows?: number; max?: number } = {},
  ) => {
    const { hint, placeholder, rows, max } = options;
    const input = (id: string, field: TextKey, fallback?: string) =>
      rows ? (
        <textarea
          id={id}
          value={form[field]}
          maxLength={max}
          rows={rows}
          onChange={set(field)}
          placeholder={fallback || placeholder || t("Điền thông tin")}
          className={`${fieldClass} h-auto resize-y py-3`}
        />
      ) : (
        <input
          id={id}
          value={form[field]}
          maxLength={max}
          onChange={set(field)}
          placeholder={fallback || placeholder || t("Điền thông tin")}
          className={fieldClass}
        />
      );
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={label} htmlFor={`guide-${key}`} hint={hint}>
          {input(`guide-${key}`, key)}
        </Field>
        <Field label={`${label} (EN)`} htmlFor={`guide-${keyEn}`}>
          {input(`guide-${keyEn}`, keyEn, form[key].trim())}
        </Field>
      </div>
    );
  };

  const exitRef = useModalExit<HTMLDivElement>();
  // Render vào body để lớp phủ che cả sidebar và header dính
  return createPortal(
    <div ref={exitRef} className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto animate-fade-in bg-black/20 backdrop-blur-[5px] sm:bg-white/50 sm:px-4 sm:py-10 sm:pt-16">
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="guide-modal-title"
        onSubmit={submit}
        className="w-full max-w-[860px] rounded-t-2xl bg-white max-sm:mt-auto max-sm:animate-sheet-up sm:animate-pop-in sm:rounded-xl shadow-[0_7px_8px_-4px_rgba(0,0,0,0.2),0_12px_17px_2px_rgba(0,0,0,0.14),0_5px_22px_4px_rgba(0,0,0,0.12)]"
      >
        <div className="flex items-center justify-end gap-2 px-4 pt-4 pb-1 max-sm:flex-row-reverse sm:items-end sm:justify-between sm:gap-4 sm:px-6 sm:pt-6 sm:pb-4">
          <h2 id="guide-modal-title" className="text-xl leading-8 font-semibold text-[#303030] sm:text-2xl">
            {editing ? t("Chỉnh sửa hướng dẫn viên") : t("Thêm hướng dẫn viên")}
          </h2>
          <button
            type="button"
            aria-label={t("Đóng")}
            onClick={onClose}
            className="shrink-0 rounded-lg transition-opacity hover:opacity-70"
          >
            <Image src="/images/admin/close.svg" alt="" width={24} height={24} />
          </button>
        </div>

        <div className="flex flex-col gap-6 px-4 pt-4 pb-6 sm:px-6">
          <div className="grid gap-6 sm:grid-cols-[220px_1fr]">
            <Field label={t("Ảnh chân dung")} hint={t("Nên dùng ảnh dọc, tỉ lệ 4:5, tối thiểu 800px chiều rộng.")}>
              <DropZone
                kind="image"
                value={form.photo || null}
                uploading={uploading}
                onPick={pickImage}
                onClear={() => setForm((current) => ({ ...current, photo: "" }))}
              />
            </Field>
            <div className="flex flex-col gap-6">
              <Field label={t("Họ và tên")} htmlFor="guide-name" required>
                <input
                  id="guide-name"
                  autoFocus
                  value={form.name}
                  maxLength={100}
                  onChange={set("name")}
                  placeholder={t("Điền thông tin")}
                  className={fieldClass}
                />
              </Field>
              <div className="grid gap-4 sm:grid-cols-[1fr_160px]">
                <Field
                  label={t("Đường dẫn")}
                  htmlFor="guide-slug"
                  hint={t("Bỏ trống để lấy theo tên. Địa chỉ hồ sơ: /huong-dan-vien/{slug}", { slug: finalSlug || "…" })}
                >
                  <input
                    id="guide-slug"
                    value={form.slug}
                    onChange={set("slug")}
                    placeholder={toSlug(form.name) || t("Điền thông tin")}
                    className={fieldClass}
                  />
                </Field>
                <Field label={t("Số năm kinh nghiệm")} htmlFor="guide-years">
                  <input
                    id="guide-years"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={60}
                    value={years}
                    onChange={(e) => setYears(e.target.value)}
                    placeholder="5"
                    className={fieldClass}
                  />
                </Field>
              </div>
              <div className="flex items-center justify-between gap-4 rounded-lg bg-[#f7f7f7] px-4 py-3">
                <div>
                  <p className="text-sm font-medium text-[#303030]">{t("Hiện trên website")}</p>
                  <p className="text-xs text-[#616161]">{t("Tắt để ẩn hồ sơ mà không cần xóa.")}</p>
                </div>
                <Switch
                  checked={form.visible}
                  onChange={(visible) => setForm((current) => ({ ...current, visible }))}
                  label={t("Hiện trên website")}
                />
              </div>
            </div>
          </div>

          <hr className="border-[#e3e3e3]" />

          <p className="text-xs text-[#616161]">
            {t("Ô tiếng Anh (EN) để trống thì trang tiếng Anh dùng nội dung tiếng Việt.")}
          </p>
          {pair("title", "titleEn", t("Chức danh"), {
            placeholder: t("vd. Hướng dẫn viên chính tại Irkutsk"),
            max: 120,
          })}
          {pair("languages", "languagesEn", t("Ngôn ngữ"), {
            hint: t("Cách nhau bằng dấu phẩy."),
            placeholder: t("vd. Tiếng Việt, Tiếng Nga, Tiếng Anh"),
            max: 200,
          })}
          {pair("regions", "regionsEn", t("Khu vực dẫn tour"), {
            hint: t("Cách nhau bằng dấu phẩy."),
            placeholder: t("vd. Hồ Baikal, Irkutsk, Olkhon"),
            max: 200,
          })}
          {pair("summary", "summaryEn", t("Giới thiệu ngắn"), {
            hint: t("1–2 câu, hiện trên thẻ hồ sơ và làm mô tả SEO."),
            rows: 3,
            max: MAX_GUIDE_SUMMARY,
          })}
          {pair("bio", "bioEn", t("Giới thiệu chi tiết"), {
            hint: t("Kinh nghiệm, thế mạnh, kỷ niệm với khách. Các đoạn cách nhau bằng một dòng trống."),
            rows: 8,
            max: MAX_GUIDE_BIO,
          })}

          {error && (
            <p role="alert" className="font-roboto text-sm leading-5 text-[#c70a24]">
              {error}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-[#e3e3e3] p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:p-6 max-sm:[&>*]:flex-1 max-sm:[&>button]:h-11 max-sm:[&>div]:flex-col-reverse max-sm:[&>div]:items-stretch max-sm:[&>div>*]:h-11">
          <button
            type="button"
            onClick={onClose}
            className="h-10 rounded-lg px-3 font-roboto text-sm leading-5 text-[#303030] transition-colors hover:bg-[#f1f1f1] max-sm:hidden"
          >
            {t("Hủy bỏ")}
          </button>
          <div className="flex items-center gap-3">
            {onDelete && (
              <AdminButton
                variant="neutral"
                icon="/images/admin/trash-red.svg"
                disabled={busy}
                onClick={remove}
                className="text-[#c70a24]!"
              >
                {t("Xóa")}
              </AdminButton>
            )}
            <AdminButton
              type="submit"
              disabled={busy || uploading}
              icon={editing ? "/images/admin/floppy.svg" : "/images/admin/plus.svg"}
            >
              {editing ? t("Lưu lại") : t("Thêm")}
            </AdminButton>
          </div>
        </div>
      </form>
    </div>,
    document.body,
  );
}
