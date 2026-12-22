"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MAX_GUIDE_BIO, MAX_GUIDE_GALLERY, MAX_GUIDE_SUMMARY, type Guide, type GuideForm } from "@/lib/guides/types";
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
  gallery: [],
  title: "",
  languages: "",
  regions: "",
  experienceYears: null,
  whatsapp: "",
  telegram: "",
  summary: "",
  bio: "",
  visible: true,
  titleRu: "",
  languagesRu: "",
  regionsRu: "",
  summaryRu: "",
  bioRu: "",
};

type TextKey = Exclude<keyof GuideForm, "experienceYears" | "visible" | "gallery">;

/** Modal tạo / sửa hồ sơ hướng dẫn viên; cột trái tiếng Việt, cột phải tiếng Anh. */
export function GuideModal({ guide, takenSlugs, onClose, onSave, onDelete }: GuideModalProps) {
  const t = useAdminT();
  const editing = Boolean(guide);
  // Modal chỉ sửa các trường của form; id nằm ở URL API
  const [form, setForm] = useState<GuideForm>(() => ({ ...EMPTY, ...guide }));
  const [years, setYears] = useState(guide?.experienceYears?.toString() ?? "");
  const [uploading, setUploading] = useState(false);
  const [galleryUploading, setGalleryUploading] = useState(false);
  const galleryInput = useRef<HTMLInputElement>(null);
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

  /** Tải lần lượt các ảnh đã chọn vào album; ảnh lỗi thì dừng và báo, ảnh đã tải vẫn giữ. */
  const addGallery = async (files: File[]) => {
    const room = MAX_GUIDE_GALLERY - form.gallery.length;
    if (room <= 0) {
      setError(t("Album chỉ được tối đa {count} ảnh.", { count: MAX_GUIDE_GALLERY }));
      return;
    }
    setGalleryUploading(true);
    setError(null);
    try {
      for (const file of files.slice(0, room)) {
        const url = await uploadMedia(file, t);
        setForm((current) => ({ ...current, gallery: [...current.gallery, url] }));
      }
      if (files.length > room) setError(t("Album chỉ được tối đa {count} ảnh.", { count: MAX_GUIDE_GALLERY }));
    } catch (e) {
      setError(e instanceof Error ? e.message : t("Không tải được ảnh lên."));
    } finally {
      setGalleryUploading(false);
    }
  };

  const moveGallery = (index: number, step: -1 | 1) =>
    setForm((current) => {
      const next = [...current.gallery];
      const target = index + step;
      if (target < 0 || target >= next.length) return current;
      [next[index], next[target]] = [next[target], next[index]];
      return { ...current, gallery: next };
    });

  const removeGallery = (index: number) =>
    setForm((current) => ({ ...current, gallery: current.gallery.filter((_, i) => i !== index) }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || uploading || galleryUploading) return;
    if (!form.name.trim()) {
      setError(t("Hướng dẫn viên cần có tên."));
      return;
    }
    if (!finalSlug) {
      setError(t("Đường dẫn không hợp lệ."));
      return;
    }
    if (finalSlug !== guide?.slug && takenSlugs.includes(finalSlug)) {
      setError(t("Đường dẫn /guides/{slug} đã được dùng cho hướng dẫn viên khác.", { slug: finalSlug }));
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
    keyRu: TextKey,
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
        <Field label={`${label} (RU)`} htmlFor={`guide-${keyRu}`}>
          {input(`guide-${keyRu}`, keyRu, form[key].trim())}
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
                  hint={t("Bỏ trống để lấy theo tên. Địa chỉ hồ sơ: /guides/{slug}", { slug: finalSlug || "…" })}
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

          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="WhatsApp"
              htmlFor="guide-whatsapp"
              hint={t("Số có mã quốc gia hoặc link wa.me. Để trống cả hai ô thì dùng liên hệ chung.")}
            >
              <input
                id="guide-whatsapp"
                value={form.whatsapp}
                maxLength={200}
                onChange={set("whatsapp")}
                placeholder="+7 914 123 45 67"
                className={fieldClass}
              />
            </Field>
            <Field
              label="Telegram"
              htmlFor="guide-telegram"
              hint={t("@tên_người_dùng hoặc link t.me. Để trống cả hai ô thì dùng liên hệ chung.")}
            >
              <input
                id="guide-telegram"
                value={form.telegram}
                maxLength={200}
                onChange={set("telegram")}
                placeholder="@username"
                className={fieldClass}
              />
            </Field>
          </div>

          <Field
            label={t("Album ảnh ({count}/{max})", { count: form.gallery.length, max: MAX_GUIDE_GALLERY })}
            hint={t("Ảnh dẫn tour, ảnh với khách… hiện ở trang hồ sơ. Chọn được nhiều ảnh một lần; dùng mũi tên để đổi thứ tự.")}
          >
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
              {form.gallery.map((src, i) => (
                <div key={src} className="group relative aspect-square overflow-hidden rounded-lg bg-[#f1f1f1]">
                  {/* eslint-disable-next-line @next/next/no-img-element -- ảnh vừa tải lên, chỉ xem trước */}
                  <img src={src} alt="" className="size-full object-cover" />
                  <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1 bg-black/55 p-1">
                    <button
                      type="button"
                      aria-label={t("Đưa lên trước")}
                      disabled={i === 0}
                      onClick={() => moveGallery(i, -1)}
                      className="flex size-7 items-center justify-center rounded text-sm text-white hover:bg-white/20 disabled:opacity-30"
                    >
                      ←
                    </button>
                    <button
                      type="button"
                      aria-label={t("Xóa ảnh")}
                      onClick={() => removeGallery(i)}
                      className="flex size-7 items-center justify-center rounded text-sm text-white hover:bg-[#c70a24]"
                    >
                      ✕
                    </button>
                    <button
                      type="button"
                      aria-label={t("Đưa ra sau")}
                      disabled={i === form.gallery.length - 1}
                      onClick={() => moveGallery(i, 1)}
                      className="flex size-7 items-center justify-center rounded text-sm text-white hover:bg-white/20 disabled:opacity-30"
                    >
                      →
                    </button>
                  </div>
                </div>
              ))}
              {form.gallery.length < MAX_GUIDE_GALLERY && (
                <button
                  type="button"
                  disabled={galleryUploading}
                  onClick={() => galleryInput.current?.click()}
                  className="flex aspect-square flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-[#303030] text-sm text-[#303030] transition-colors hover:bg-[#f1f1f1] disabled:opacity-60"
                >
                  <span aria-hidden="true" className="text-2xl leading-none">+</span>
                  {galleryUploading ? t("Đang tải…") : t("Thêm ảnh")}
                </button>
              )}
            </div>
            <input
              ref={galleryInput}
              type="file"
              accept="image/*"
              multiple
              hidden
              onChange={(e) => {
                const files = Array.from(e.target.files ?? []);
                e.target.value = "";
                if (files.length) void addGallery(files);
              }}
            />
          </Field>

          <hr className="border-[#e3e3e3]" />

          <p className="text-xs text-[#616161]">
            {t("Ô tiếng Anh (EN) để trống thì trang tiếng Anh dùng nội dung tiếng Việt.")}
          </p>
          {pair("title", "titleRu", t("Chức danh"), {
            placeholder: t("vd. Hướng dẫn viên chính tại Irkutsk"),
            max: 120,
          })}
          {pair("languages", "languagesRu", t("Ngôn ngữ"), {
            hint: t("Cách nhau bằng dấu phẩy."),
            placeholder: t("vd. Tiếng Việt, Tiếng Nga, Tiếng Anh"),
            max: 200,
          })}
          {pair("regions", "regionsRu", t("Khu vực dẫn tour"), {
            hint: t("Cách nhau bằng dấu phẩy."),
            placeholder: t("vd. Hồ Baikal, Irkutsk, Olkhon"),
            max: 200,
          })}
          {pair("summary", "summaryRu", t("Giới thiệu ngắn"), {
            hint: t("1–2 câu, hiện trên thẻ hồ sơ và làm mô tả SEO."),
            rows: 3,
            max: MAX_GUIDE_SUMMARY,
          })}
          {pair("bio", "bioRu", t("Giới thiệu chi tiết"), {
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
              disabled={busy || uploading || galleryUploading}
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
