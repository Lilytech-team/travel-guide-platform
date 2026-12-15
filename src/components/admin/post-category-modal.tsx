"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { MAX_CATEGORY_DESCRIPTION, type PostCategory, type PostCategoryForm } from "@/lib/posts/types";
import { toSlug } from "@/lib/slug";
import { AdminButton } from "./admin-header";
import { useAdminT } from "./admin-locale";
import { DropZone, uploadMedia } from "./editor-modals";
import { useModalExit } from "./use-modal-exit";
import { Field, fieldClass } from "./admin-ui";

type PostCategoryModalProps = {
  /** Không có thì là tạo mới */
  category?: PostCategory;
  /** Đường dẫn đã dùng, để báo trùng trước khi gửi */
  takenSlugs: string[];
  onClose: () => void;
  /** Lưu lên máy chủ; trả về lỗi để hiện trong modal, null khi đã lưu */
  onSave: (category: PostCategoryForm) => Promise<string | null>;
  /** Chỉ có khi sửa; trả về true khi đã xóa */
  onDelete?: () => Promise<boolean>;
};

export function PostCategoryModal({ category, takenSlugs, onClose, onSave, onDelete }: PostCategoryModalProps) {
  const t = useAdminT();
  const editing = Boolean(category);
  const [name, setName] = useState(category?.name ?? "");
  const [nameRu, setNameRu] = useState(category?.nameRu ?? "");
  const [slug, setSlug] = useState(category?.slug ?? "");
  const [description, setDescription] = useState(category?.description ?? "");
  const [descriptionRu, setDescriptionRu] = useState(category?.descriptionRu ?? "");
  const [image, setImage] = useState(category?.image ?? "");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const pickImage = async (file: File) => {
    setUploading(true);
    setError(null);
    try {
      setImage(await uploadMedia(file, t));
    } catch (e) {
      setError(e instanceof Error ? e.message : t("Không tải được ảnh lên."));
    } finally {
      setUploading(false);
    }
  };

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  const finalSlug = toSlug(slug || name);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || uploading) return;
    if (!name.trim()) {
      setError(t("Chuyên mục cần có tên."));
      return;
    }
    if (!finalSlug) {
      setError(t("Đường dẫn không hợp lệ."));
      return;
    }
    if (finalSlug !== category?.slug && takenSlugs.includes(finalSlug)) {
      setError(t("Đường dẫn /category/{slug} đã được dùng cho chuyên mục khác.", { slug: finalSlug }));
      return;
    }
    setBusy(true);
    setError(null);
    const failure = await onSave({
      name: name.trim(),
      slug: finalSlug,
      nameRu: nameRu.trim(),
      description: description.trim(),
      descriptionRu: descriptionRu.trim(),
      image,
    });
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

  const exitRef = useModalExit<HTMLDivElement>();
  // Render vào body để lớp phủ che cả sidebar và header dính
  return createPortal(
    <div ref={exitRef} className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto animate-fade-in bg-black/20 backdrop-blur-[5px] sm:bg-white/50 sm:px-4 sm:py-10 sm:pt-20">
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="post-category-modal-title"
        onSubmit={submit}
        className="w-full max-w-[530px] rounded-t-2xl bg-white max-sm:mt-auto max-sm:animate-sheet-up sm:animate-pop-in sm:rounded-xl shadow-[0_7px_8px_-4px_rgba(0,0,0,0.2),0_12px_17px_2px_rgba(0,0,0,0.14),0_5px_22px_4px_rgba(0,0,0,0.12)]"
      >
        <div className="flex items-center justify-end gap-2 px-4 pt-4 pb-1 max-sm:flex-row-reverse sm:items-end sm:justify-between sm:gap-4 sm:px-6 sm:pt-6 sm:pb-4">
          <h2 id="post-category-modal-title" className="text-xl leading-8 font-semibold text-[#303030] sm:text-2xl">
            {editing ? t("Chỉnh sửa chuyên mục") : t("Tạo chuyên mục mới")}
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
          <Field label={t("Tên chuyên mục")} htmlFor="post-category-name">
            <input
              id="post-category-name"
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t("Điền thông tin")}
              className={fieldClass}
            />
          </Field>
          <Field
            label={t("Tên tiếng Anh")}
            htmlFor="post-category-name-en"
            hint={t("Hiện trên trang tiếng Anh; bỏ trống sẽ dùng tên tiếng Việt.")}
          >
            <input
              id="post-category-name-en"
              value={nameRu}
              maxLength={100}
              onChange={(e) => setNameRu(e.target.value)}
              placeholder={name.trim() || t("Điền thông tin")}
              className={fieldClass}
            />
          </Field>
          <Field
            label={t("Đường dẫn")}
            htmlFor="post-category-slug"
            hint={t("Bỏ trống để lấy theo tên. Địa chỉ chuyên mục: /category/{slug}", { slug: finalSlug || "…" })}
          >
            <input
              id="post-category-slug"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder={toSlug(name) || t("Điền thông tin")}
              className={fieldClass}
            />
          </Field>
          <Field
            label={t("Giới thiệu chuyên mục")}
            htmlFor="post-category-description"
            hint={t(
              "Hiện đầu trang chuyên mục và làm mô tả SEO (Google lấy khoảng 160 ký tự đầu). Nên 2–4 câu, có từ khoá chính.",
            )}
          >
            <textarea
              id="post-category-description"
              value={description}
              maxLength={MAX_CATEGORY_DESCRIPTION}
              rows={4}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t("Điền thông tin")}
              className={`${fieldClass} h-auto resize-y py-3`}
            />
          </Field>
          <Field
            label={t("Giới thiệu tiếng Anh")}
            htmlFor="post-category-description-en"
            hint={t("Hiện trên trang tiếng Anh; bỏ trống sẽ không hiện đoạn giới thiệu ở bản tiếng Anh.")}
          >
            <textarea
              id="post-category-description-en"
              value={descriptionRu}
              maxLength={MAX_CATEGORY_DESCRIPTION}
              rows={4}
              onChange={(e) => setDescriptionRu(e.target.value)}
              placeholder={t("Điền thông tin")}
              className={`${fieldClass} h-auto resize-y py-3`}
            />
          </Field>
          <Field
            label={t("Ảnh điểm đến")}
            hint={t("Hiện trên thẻ điểm đến ở trang chủ. Nên dùng ảnh ngang, tối thiểu 1200px chiều rộng. Bỏ trống sẽ lấy ảnh bìa bài viết mới nhất.")}
          >
            <DropZone
              kind="image"
              value={image || null}
              uploading={uploading}
              onPick={pickImage}
              onClear={() => setImage("")}
            />
          </Field>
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
              {editing ? t("Lưu lại") : t("Tạo")}
            </AdminButton>
          </div>
        </div>
      </form>
    </div>,
    document.body,
  );
}
