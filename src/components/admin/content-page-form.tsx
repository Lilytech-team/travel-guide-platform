"use client";

import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { localePath, type Locale } from "@/lib/i18n/config";
import { MAX_PAGE_TITLE, PAGE_ADMIN, type ContentPageEdit } from "@/lib/pages/types";
import type { PostContentBlock } from "@/lib/posts/types";
import { AdminButton, AdminHeader, adminButtonClass } from "./admin-header";
import { useAdminT } from "./admin-locale";
import { Card, Field, fieldClass, Switch } from "./admin-ui";
import { PostEditor, withKeys, withoutKeys } from "./post-editor";

const LOCALE_OPTIONS: { value: Locale; label: string }[] = [
  { value: "vi", label: "Tiếng Việt" },
  { value: "en", label: "Tiếng Anh" },
];

const EMPTY_BODY: PostContentBlock[] = [{ type: "text", html: "" }];

/** Trên mobile nút lưu thành chữ xanh ở thanh tiêu đề */
const SAVE_BUTTON_MOBILE =
  "max-lg:h-auto max-lg:bg-transparent max-lg:px-1 max-lg:text-[#005bd3] max-lg:hover:bg-transparent max-lg:[&>img]:hidden";

/** Đoạn văn có chữ thật, không tính đoạn trống trình soạn để lại */
const hasText = (blocks: PostContentBlock[]) =>
  blocks.some((block) => block.type !== "text" || block.html.replace(/<[^>]*>|&nbsp;/g, "").trim());

/**
 * Soạn một trang thông tin bằng trình soạn bài viết. Một lần lưu gửi cả hai bản
 * ngôn ngữ; bản tiếng Anh để trống thì trang /en hiện tiếng Việt.
 */
export function ContentPageForm({ initial }: { initial: ContentPageEdit }) {
  const t = useAdminT();
  const router = useRouter();
  const formId = useId();
  const [locale, setLocale] = useState<Locale>("vi");
  const english = locale === "en";
  const [title, setTitle] = useState(initial.title);
  const [blocks, setBlocks] = useState(() => withKeys(initial.content.length ? initial.content : EMPTY_BODY));
  const [enTitle, setEnTitle] = useState(initial.en.title);
  const [enBlocks, setEnBlocks] = useState(() =>
    withKeys(initial.en.content.length ? initial.en.content : EMPTY_BODY),
  );
  const [visible, setVisible] = useState(initial.visible);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  /** Mọi thay đổi đều ẩn thông báo "Đã lưu" */
  const edited =
    <T,>(setter: (value: T) => void) =>
    (value: T) => {
      setter(value);
      setSaved(false);
    };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy || uploading) return;
    const content = withoutKeys(blocks);
    // Lỗi ở bản tiếng Việt thì chuyển về tab đó để người sửa thấy ngay
    if (!title.trim()) {
      setLocale("vi");
      return setError(t("Hãy nhập tiêu đề trang."));
    }
    if (!hasText(content)) {
      setLocale("vi");
      return setError(t("Hãy nhập nội dung trang."));
    }

    setBusy(true);
    setError("");
    const response = await fetch(`/api/admin/pages/${initial.slug}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, content, visible, en: { title: enTitle, content: withoutKeys(enBlocks) } }),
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
        title={t(PAGE_ADMIN[initial.slug].label)}
        subtitle={t(PAGE_ADMIN[initial.slug].description)}
        backHref="/admin/pages"
      >
        <a
          href={localePath(locale, `/${initial.slug}`)}
          target="_blank"
          rel="noreferrer"
          className={`${adminButtonClass("outline")} max-lg:hidden`}
        >
          {t("Xem trên website")}
        </a>
        <AdminButton
          type="submit"
          form={formId}
          disabled={busy || uploading}
          icon="/images/admin/floppy.svg"
          className={SAVE_BUTTON_MOBILE}
        >
          {busy ? t("Đang lưu…") : t("Lưu lại")}
        </AdminButton>
      </AdminHeader>

      <form
        id={formId}
        onSubmit={onSubmit}
        noValidate
        className="mx-auto flex w-full max-w-[836px] flex-col gap-6 px-4 py-6"
      >
        {error && (
          <p
            role="alert"
            className="rounded-lg border border-[#c70a24]/30 bg-[#c70a24]/8 px-4 py-2.5 text-sm text-[#c70a24]"
          >
            {error}
          </p>
        )}
        {saved && (
          <p
            role="status"
            className="rounded-lg border border-[#29845a]/30 bg-[#29845a]/8 px-4 py-2.5 text-sm text-[#29845a]"
          >
            {t("Đã lưu. Nội dung mới đã hiện trên website.")}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div role="radiogroup" aria-label={t("Ngôn ngữ nội dung")} className="flex rounded-lg bg-[#f1f1f1] p-1">
            {LOCALE_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={locale === option.value}
                onClick={() => {
                  setLocale(option.value);
                  setError("");
                }}
                className={`h-8 rounded-lg px-4 text-sm leading-5 font-medium transition-colors ${
                  locale === option.value ? "bg-white text-[#005bd3] shadow-sm" : "text-[#616161] hover:text-[#303030]"
                }`}
              >
                {t(option.label)}
              </button>
            ))}
          </div>
          {english && (
            <p className="text-sm leading-5 text-[#616161]">
              {t("Nội dung này hiện ở trang tiếng Anh (/en). Phần bỏ trống sẽ hiện bản tiếng Việt.")}
            </p>
          )}
        </div>

        {!english && (
          <Card
            title={t("Hiển thị trên website")}
            subtitle={t("Tắt thì trang báo không tìm thấy và ẩn khỏi footer, sitemap.")}
            action={<Switch checked={visible} onChange={edited(setVisible)} label={t("Hiển thị trên website")} />}
          >
            {null}
          </Card>
        )}

        <Card title={english ? t("Bản tiếng Anh") : t("Nội dung")}>
          <Field
            label={english ? t("Tiêu đề tiếng Anh") : t("Tiêu đề trang")}
            htmlFor={`${formId}-title`}
            required={!english}
          >
            <input
              id={`${formId}-title`}
              value={english ? enTitle : title}
              maxLength={MAX_PAGE_TITLE}
              placeholder={english ? title || t("Bỏ trống để hiện tiêu đề tiếng Việt") : t("Điền tiêu đề")}
              onChange={(e) => (english ? edited(setEnTitle) : edited(setTitle))(e.target.value)}
              className={`${fieldClass} h-14`}
            />
          </Field>
          <div className="flex flex-col gap-2">
            <span className="text-base leading-6 font-bold text-[#303030]">
              {english ? t("Nội dung tiếng Anh") : t("Nội dung trang")}
            </span>
            {/* key: đổi ngôn ngữ thì dựng lại ô soạn vì đoạn văn tự giữ HTML ban đầu */}
            <PostEditor
              key={locale}
              blocks={english ? enBlocks : blocks}
              onChange={english ? edited(setEnBlocks) : edited(setBlocks)}
              onUploading={setUploading}
              label={english ? t("Nội dung tiếng Anh") : t("Nội dung trang")}
              placeholder={english ? t("Bỏ trống để hiện nội dung tiếng Việt") : t("Viết nội dung trang")}
            />
          </div>
        </Card>
      </form>
    </>
  );
}
