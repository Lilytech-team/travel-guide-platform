"use client";

import Image from "next/image";
import { useState, type FormEvent } from "react";
import { useI18n } from "./i18n-provider";

type Field = "name" | "email" | "message";
type Errors = Partial<Record<Field, string>>;
type Dictionary = ReturnType<typeof useI18n>["t"];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(t: Dictionary, data: Record<Field, string>): Errors {
  const errors: Errors = {};
  if (!data.name) errors.name = t.contact.nameRequired;
  if (!data.email) errors.email = t.contact.emailRequired;
  else if (!EMAIL_PATTERN.test(data.email)) errors.email = t.contact.emailInvalid;
  if (!data.message) errors.message = t.contact.messageRequired;
  return errors;
}

const FIELD_CLASS =
  "w-full border bg-ink/4 px-3.5 py-4 text-base leading-6 text-ink/90 outline-none transition-colors placeholder:text-ink/38 focus:border-primary focus:bg-surface";

type Status = { kind: "idle" | "sent" | "error"; text?: string };

/** `show`: các ô không bắt buộc, bật/tắt ở "Trang liên hệ" trong quản trị. */
export function ContactForm({ show }: { show: { phone: boolean; travelDate: boolean; groupSize: boolean } }) {
  const { locale, t } = useI18n();
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const form = e.currentTarget;
    const data = new FormData(form);
    const read = (key: string) => String(data.get(key) ?? "").trim();
    const values = { name: read("name"), email: read("email"), message: read("message") };
    const next = validate(t, values);
    setErrors(next);
    if (Object.keys(next).length > 0) {
      setStatus({ kind: "idle" });
      form.querySelector<HTMLElement>(`[name="${Object.keys(next)[0]}"]`)?.focus();
      return;
    }
    setBusy(true);
    const response = await fetch("/api/inquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...values,
        phone: read("phone"),
        travelDate: read("travelDate"),
        groupSize: read("groupSize"),
        website: read("website"),
        locale,
      }),
    }).catch(() => null);
    setBusy(false);
    if (!response?.ok) {
      setStatus({ kind: "error", text: response?.status === 429 ? t.contact.tooMany : t.contact.sendFailed });
      return;
    }
    form.reset();
    setStatus({ kind: "sent" });
  }

  function clearError(field: Field) {
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
    if (status.kind !== "idle") setStatus({ kind: "idle" });
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-6">
      <TextField label={t.contact.name} name="name" autoComplete="name" error={errors.name} onInput={clearError} />
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <TextField label={t.contact.email} name="email" type="email" autoComplete="email" error={errors.email} onInput={clearError} />
        {show.phone && (
          <OptionalField label={t.contact.phone} optional={t.contact.optional} name="phone" type="tel" autoComplete="tel" />
        )}
      </div>
      {(show.travelDate || show.groupSize) && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {show.travelDate && (
            <OptionalField
              label={t.contact.travelDate}
              optional={t.contact.optional}
              name="travelDate"
              placeholder={t.contact.travelDatePlaceholder}
            />
          )}
          {show.groupSize && (
            <OptionalField
              label={t.contact.groupSize}
              optional={t.contact.optional}
              name="groupSize"
              placeholder={t.contact.groupSizePlaceholder}
            />
          )}
        </div>
      )}
      {/* Ô bẫy cho bot: người thật không thấy nên để trống */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor="contact-message" className="text-base leading-6 font-medium text-ink/90">
          {t.contact.message}
        </label>
        <textarea
          id="contact-message"
          name="message"
          maxLength={3000}
          placeholder={t.contact.messagePlaceholder}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={errors.message ? "contact-message-error" : undefined}
          onInput={() => clearError("message")}
          className={`${FIELD_CLASS} h-[200px] resize-none rounded-xl ${
            errors.message ? "border-red-500" : "border-line"
          }`}
        />
        {errors.message && <FieldError id="contact-message-error">{errors.message}</FieldError>}
      </div>

      <div className="flex flex-col-reverse items-stretch gap-4 pt-4 sm:flex-row sm:items-center sm:justify-end">
        {status.kind === "sent" && (
          <p role="status" className="text-sm leading-5 text-secondary">
            {t.contact.thanks}
          </p>
        )}
        {status.kind === "error" && (
          <p role="alert" className="text-sm leading-5 text-red-600">
            {status.text}
          </p>
        )}
        <button
          type="submit"
          disabled={busy}
          className="flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm leading-5 font-medium text-white transition-colors hover:bg-primary-700 disabled:opacity-60"
        >
          <Image src="/images/contact/icon-paper-plane.svg" alt="" width={20} height={20} />
          {busy ? t.common.sending : t.contact.send}
        </button>
      </div>
    </form>
  );
}

function OptionalField({
  label,
  optional,
  name,
  type = "text",
  autoComplete,
  placeholder,
}: {
  label: string;
  optional: string;
  name: string;
  type?: string;
  autoComplete?: string;
  placeholder?: string;
}) {
  const id = `contact-${name}`;
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-base leading-6 font-medium text-ink/90">
        {label} <span className="text-sm font-normal text-ink/50">{optional}</span>
      </label>
      <input
        id={id}
        name={name}
        type={type}
        maxLength={60}
        autoComplete={autoComplete}
        placeholder={placeholder}
        className={`${FIELD_CLASS} rounded-lg border-line`}
      />
    </div>
  );
}

function TextField({
  label,
  name,
  type = "text",
  autoComplete,
  error,
  onInput,
}: {
  label: string;
  name: Field;
  type?: string;
  autoComplete?: string;
  error?: string;
  onInput: (field: Field) => void;
}) {
  const id = `contact-${name}`;
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-base leading-6 font-medium text-ink/90">
        {label}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        autoComplete={autoComplete}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        onInput={() => onInput(name)}
        className={`${FIELD_CLASS} rounded-lg ${error ? "border-red-500" : "border-line"}`}
      />
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
    </div>
  );
}

function FieldError({ id, children }: { id: string; children: string }) {
  return (
    <p id={id} role="alert" className="text-sm leading-5 text-red-600">
      {children}
    </p>
  );
}
