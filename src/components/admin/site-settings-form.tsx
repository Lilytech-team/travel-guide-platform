"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import type { AdminT } from "@/lib/admin/i18n";
import type { Locale } from "@/lib/i18n/config";
import { footerLogoClass, headerLogoClass } from "@/lib/site/logo-size";
import { isTranslatable, type SiteField, type SiteKey, type SitePage, type SiteValues } from "@/lib/site/types";
import { fieldError, HEX_COLOR_RE, siteFields } from "@/lib/site/validate";
import { AdminButton, AdminHeader } from "./admin-header";
import { useAdminT } from "./admin-locale";
import { Card, Field, fieldClass, SearchInput, Switch } from "./admin-ui";
import { ImageUpload } from "./image-upload";
import { LinkTextarea } from "./link-textarea";

type SiteSettingsFormProps = {
  settingKey: SiteKey;
  page: SitePage;
  initial: SiteValues;
  /** Bản tiếng Anh đã lưu, chỉ gồm ô đã dịch */
  translation: SiteValues;
};

const LOCALE_OPTIONS: { value: Locale; label: string }[] = [
  { value: "en", label: "Tiếng Việt" },
  { value: "ru", label: "Tiếng Anh" },
];

/** Logo, favicon: giới hạn ghi trong gợi ý của ô tải lên */
const LOGO_MAX_BYTES = 2 * 1024 * 1024;

/** Trên mobile nút lưu thành chữ xanh ở thanh tiêu đề */
const SAVE_BUTTON_MOBILE =
  "max-lg:h-auto max-lg:bg-transparent max-lg:px-1 max-lg:text-[#005bd3] max-lg:hover:bg-transparent max-lg:[&>img]:hidden";

/** Nhãn của ô: khoá dịch, hoặc chính chữ của website khi `literal`. */
const fieldLabel = (field: SiteField, t: AdminT) => (field.literal ? field.label : t(field.label));

/** Bỏ dấu, chữ thường để tìm "lien he" vẫn ra "Liên hệ". */
const fold = (text: string) =>
  text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase();

/**
 * Lỗi của ô theo ngôn ngữ quản trị. `fieldError` (dùng chung với API) trả câu tiếng Việt
 * đã ghép nhãn; gọi nó với nhãn `{label}` để lấy mẫu câu làm khoá dịch rồi điền nhãn đã dịch.
 */
function localFieldError(field: SiteField, value: unknown, t: AdminT) {
  const template = fieldError({ ...field, label: "{label}" }, value);
  if (!template) return null;
  const key = field.max ? template.replace(` ${field.max} `, " {max} ") : template;
  const label = fieldLabel(field, t);
  return t(key, { label: key.startsWith("Hãy nhập") ? label.toLowerCase() : label, max: field.max ?? "" });
}

/**
 * Form của một trang "Cấu hình trang"; các ô nhập sinh từ `page.sections`.
 * Tab Tiếng Anh chỉ hiện ô chữ, ô bỏ trống thì trang /en hiện bản tiếng Việt.
 */
export function SiteSettingsForm({ settingKey, page, initial, translation }: SiteSettingsFormProps) {
  const t = useAdminT();
  const router = useRouter();
  const formId = useId();
  const [locale, setLocale] = useState<Locale>("en");
  const [viValues, setViValues] = useState(initial);
  const [enValues, setEnValues] = useState(translation);
  const english = locale === "ru";
  // Trang chỉ có màu, ảnh (vd. "Cấu hình chung") không có bản tiếng Anh
  const hasTranslation = page.sections.some((section) => section.fields.some(isTranslatable));
  const values = english ? enValues : viValues;
  const setValues = english ? setEnValues : setViValues;
  const sections = english
    ? page.sections
        .map((section) => ({ ...section, fields: section.fields.filter(isTranslatable) }))
        .filter((section) => section.fields.length)
    : page.sections;
  // Lọc chỉ để hiển thị; lúc lưu vẫn kiểm tra và gửi mọi ô
  const [keyword, setKeyword] = useState("");
  const wanted = fold(keyword.trim());
  const shown = wanted
    ? sections
        .map((section) => ({
          ...section,
          fields: section.fields.filter((field) =>
            [fieldLabel(field, t), String(viValues[field.name] ?? ""), String(values[field.name] ?? "")].some((text) =>
              fold(text).includes(wanted),
            ),
          ),
        }))
        .filter((section) => section.fields.length)
    : sections;
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const set = (name: string, value: string | boolean) => {
    setValues((prev) => ({ ...prev, [name]: value }));
    setSaved(false);
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy || uploading) return;
    for (const field of siteFields(settingKey, locale)) {
      const message = localFieldError(field, values[field.name], t);
      if (message) return setError(message);
    }

    setBusy(true);
    setError("");
    const response = await fetch(`/api/admin/site/${settingKey}?locale=${locale}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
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
      <AdminHeader title={t(page.title)}>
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

        {hasTranslation && (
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
                    setSaved(false);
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
                {t("Nội dung này hiện ở trang tiếng Anh (/en). Lưu lại chỉ lưu bản tiếng Anh.")}
              </p>
            )}
          </div>
        )}

        {page.searchable && (
          <SearchInput
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder={t("Tìm theo chữ đang hiện trên website")}
            aria-label={t("Tìm theo chữ đang hiện trên website")}
          />
        )}
        {shown.length === 0 && (
          <p className="py-10 text-center text-sm text-[#616161]">{t("Không tìm thấy chữ phù hợp")}</p>
        )}

        {shown.map((section) => {
          if (section.upload) {
            return (
              <Card key={section.title} title={t(section.title)} subtitle={section.subtitle && t(section.subtitle)}>
                {section.fields.map((field) =>
                  field.type === "choice" ? (
                    <ChoiceField
                      key={field.name}
                      field={field}
                      value={String(values[field.name] ?? "")}
                      onChange={(v) => set(field.name, v)}
                      // Ảnh của cùng thẻ, để xem trước logo ở cỡ đang chọn
                      image={String(values[section.fields.find((f) => f.type === "image")?.name ?? ""] ?? "")}
                    />
                  ) : (
                    <ImageUpload
                      key={field.name}
                      value={String(values[field.name] ?? "") || null}
                      onChange={(url) => set(field.name, url ?? "")}
                      onUploading={setUploading}
                      onError={setError}
                      alt={t(field.label)}
                      svg={field.svg}
                      maxBytes={field.svg ? LOGO_MAX_BYTES : undefined}
                      className="min-h-[212px] bg-[#f7f7f7] px-4 py-6"
                    />
                  ),
                )}
              </Card>
            );
          }

          const fields = section.fields.map((field) => {
            const id = `${formId}-${field.name}`;
            const value = values[field.name];

            if (field.type === "switch") {
              return (
                <div key={field.name} className="flex items-start justify-between gap-4">
                  <div className="flex flex-col gap-1">
                    <span className="text-base leading-6 font-bold text-[#303030]">{t(field.label)}</span>
                    {field.hint && <p className="text-xs leading-[17px] text-[#616161]">{t(field.hint)}</p>}
                  </div>
                  <Switch checked={value === true} onChange={(on) => set(field.name, on)} label={t(field.label)} />
                </div>
              );
            }

            const text = typeof value === "string" ? value : "";
            if (field.type === "choice") {
              return <ChoiceField key={field.name} field={field} value={text} onChange={(v) => set(field.name, v)} />;
            }
            if (field.type === "color") {
              return (
                <ColorField key={field.name} id={id} field={field} value={text} onChange={(v) => set(field.name, v)} />
              );
            }
            if (field.type === "image") {
              return (
                <Field
                  key={field.name}
                  label={t(field.label)}
                  required={field.required}
                  hint={field.hint && t(field.hint)}
                >
                  <ImageUpload
                    value={text || null}
                    onChange={(url) => set(field.name, url ?? "")}
                    onUploading={setUploading}
                    onError={setError}
                    alt={t(field.label)}
                    svg={field.svg}
                  />
                  {field.defaultValue && text !== field.defaultValue && (
                    <button
                      type="button"
                      onClick={() => set(field.name, field.defaultValue ?? "")}
                      className="flex items-center gap-1.5 self-start text-sm leading-5 font-medium text-[#005bd3] hover:underline"
                    >
                      <Image src="/images/icon-arrows-clockwise.svg" alt="" width={16} height={16} />
                      {t("Khôi phục mặc định")}
                    </button>
                  )}
                </Field>
              );
            }

            if (field.type === "select") {
              return (
                <Field key={field.name} label={t(field.label)} htmlFor={id} hint={field.hint && t(field.hint)}>
                  <select
                    id={id}
                    value={text}
                    onChange={(e) => set(field.name, e.target.value)}
                    className={`${fieldClass} h-14`}
                  >
                    {field.options?.map((option) => (
                      <option key={option.value} value={option.value}>
                        {t(option.label)}
                      </option>
                    ))}
                  </select>
                </Field>
              );
            }

            const common = {
              id,
              value: text,
              maxLength: field.max,
              placeholder: english
                ? String(viValues[field.name] || (field.placeholder && t(field.placeholder)) || t("Điền thông tin"))
                : field.placeholder
                  ? t(field.placeholder)
                  : t("Điền thông tin"),
              onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
                set(field.name, e.target.value),
            };
            return (
              <Field
                key={field.name}
                label={fieldLabel(field, t)}
                htmlFor={id}
                required={field.required && !english}
                hint={field.hint && t(field.hint)}
              >
                {field.links ? (
                  <LinkTextarea
                    id={id}
                    value={text}
                    maxLength={field.max}
                    placeholder={common.placeholder}
                    onValueChange={(value) => set(field.name, value)}
                  />
                ) : field.type === "textarea" ? (
                  <textarea {...common} rows={3} className={`${fieldClass} h-auto min-h-[104px] resize-y py-3.5`} />
                ) : (
                  <input
                    {...common}
                    type={field.type === "email" ? "email" : field.type === "url" ? "url" : "text"}
                    className={`${fieldClass} h-14`}
                  />
                )}
              </Field>
            );
          });

          return (
            <Card key={section.title} title={t(section.title)} subtitle={section.subtitle && t(section.subtitle)}>
              {section.fields.every((field) => field.type === "color") ? (
                <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">{fields}</div>
              ) : (
                fields
              )}
            </Card>
          );
        })}
      </form>
    </>
  );
}

type ChoiceFieldProps = {
  field: SiteField;
  value: string;
  onChange: (value: string) => void;
  /** Ô cỡ logo: ảnh logo đang chọn, để xem trước. */
  image?: string;
};

/** Ô chọn một trong vài giá trị, dạng hàng nút; ô cỡ logo có thêm khung xem trước. */
function ChoiceField({ field, value, onChange, image }: ChoiceFieldProps) {
  const t = useAdminT();
  const preview = field.logoPreview;
  return (
    <Field label={t(field.label)} hint={field.hint && t(field.hint)}>
      <div role="radiogroup" aria-label={t(field.label)} className="flex flex-wrap gap-2">
        {field.options?.map((option) => {
          const active = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(option.value)}
              className={`h-9 rounded-lg border px-4 text-sm leading-5 font-medium transition-colors ${
                active
                  ? "border-[#303030] bg-[#303030] text-white"
                  : "border-[#d0d0d0] bg-white text-[#303030] hover:bg-[#f1f1f1]"
              }`}
            >
              {t(option.label)}
            </button>
          );
        })}
      </div>
      {preview && image && (
        <div
          className={`mt-2 flex items-center rounded-lg border border-[#e3e3e3] px-5 ${
            preview === "header" ? "h-[72px] bg-white" : "min-h-[104px] bg-[#0b1722] py-4"
          }`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- chỉ xem trước logo ở cỡ đang chọn */}
          <img
            src={image}
            alt={t("Xem trước")}
            className={`w-auto object-contain object-left ${preview === "header" ? headerLogoClass(value) : footerLogoClass(value)}`}
          />
        </div>
      )}
    </Field>
  );
}

type ColorFieldProps = { id: string; field: SiteField; value: string; onChange: (value: string) => void };

/** Ô màu: ô xem trước, ô nhập mã #RRGGBB và nút mở bảng chọn màu của trình duyệt. */
function ColorField({ id, field, value, onChange }: ColorFieldProps) {
  const t = useAdminT();
  const label = t(field.label);
  const valid = HEX_COLOR_RE.test(value);
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col gap-1">
        <label htmlFor={id} className="text-sm leading-5 font-bold text-[#303030]">
          {label}
        </label>
        {field.hint && <p className="text-xs leading-[17px] text-[#616161]">{t(field.hint)}</p>}
      </div>
      <div className="flex items-center gap-2">
        <span
          aria-hidden="true"
          className="size-12 shrink-0 rounded-lg border border-[#e3e3e3]"
          style={valid ? { backgroundColor: value } : undefined}
        />
        <div className="flex h-12 w-[152px] items-center gap-1 rounded-lg bg-[#ecf2fc] p-1">
          <input
            id={id}
            value={value}
            maxLength={7}
            spellCheck={false}
            autoComplete="off"
            aria-invalid={!valid}
            onChange={(e) => onChange(e.target.value.toUpperCase())}
            className={`h-10 min-w-0 flex-1 rounded-md border bg-white px-3 font-roboto text-sm leading-5 text-[#303030] outline-none transition-colors focus:border-[#005bd3] ${
              valid ? "border-transparent" : "border-[#c70a24]"
            }`}
          />
          <label
            title={t("Chọn màu")}
            className="relative flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-md transition-colors hover:bg-white/70"
          >
            <Image src="/images/admin/palette.svg" alt="" width={20} height={20} />
            <input
              type="color"
              value={valid ? value.toLowerCase() : "#000000"}
              onChange={(e) => onChange(e.target.value.toUpperCase())}
              aria-label={t("Chọn {label}", { label: label.toLowerCase() })}
              className="absolute inset-0 size-full cursor-pointer opacity-0"
            />
          </label>
        </div>
      </div>
    </div>
  );
}
