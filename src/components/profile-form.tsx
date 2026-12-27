"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { COUNTRIES } from "@/data/countries";
import { authClient } from "@/lib/auth/client";
import { useI18n } from "./i18n-provider";
import { Select } from "./ui/select";
import { UserAvatar } from "./user-avatar";

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

type ProfileFormProps = {
  user: { name: string; email: string; image: string | null; country: string };
  /** Chỉ người dùng (vai trò "user") tự xóa được tài khoản */
  canDelete: boolean;
};

const inputClass =
  "rounded-xl border border-black/23 px-3.5 py-4 font-roboto text-base leading-6 text-ink/90 outline-none placeholder:text-ink/60 focus:border-primary";

/** Ảnh mới chỉ tải lên khi bấm "Lưu thông tin". */
export function ProfileForm({ user, canDelete }: ProfileFormProps) {
  const router = useRouter();
  const { t, locale } = useI18n();
  const { refetch } = authClient.useSession();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(user.image);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ error: boolean; text: string } | null>(null);
  const [confirming, setConfirming] = useState(false);

  const blobRef = useRef<string | null>(null);

  // URL xem trước của file chọn từ máy; thu hồi khi đổi file hoặc rời trang
  function showFile(next: File | null) {
    if (blobRef.current) URL.revokeObjectURL(blobRef.current);
    blobRef.current = next ? URL.createObjectURL(next) : null;
    setFile(next);
    setPreview(blobRef.current);
  }
  useEffect(
    () => () => {
      if (blobRef.current) URL.revokeObjectURL(blobRef.current);
    },
    [],
  );

  function pick(next: File) {
    if (!IMAGE_TYPES.includes(next.type)) {
      return setMessage({ error: true, text: t.profile.imageType });
    }
    if (next.size > MAX_IMAGE_BYTES) return setMessage({ error: true, text: t.profile.imageSize });
    setMessage(null);
    showFile(next);
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const data = new FormData(e.currentTarget);
    if (!String(data.get("name") ?? "").trim()) return setMessage({ error: true, text: t.common.nameRequired });
    if (!data.get("country")) return setMessage({ error: true, text: t.common.countryRequired });

    const body = new FormData();
    body.set("name", String(data.get("name")));
    body.set("country", String(data.get("country")));
    body.set("locale", locale);
    if (file) body.set("avatar", file);
    else if (!preview) body.set("removeAvatar", "1");

    setBusy(true);
    setMessage(null);
    const response = await fetch("/api/me", { method: "PUT", body }).catch(() => null);
    const result = (await response?.json().catch(() => null)) as { error?: string } | null;
    setBusy(false);
    if (!response?.ok) {
      return setMessage({ error: true, text: result?.error ?? t.profile.saveFailed });
    }
    // Giữ ảnh đang xem trước (đã lưu), chỉ bỏ file chờ tải lên
    setFile(null);
    setMessage({ error: false, text: t.profile.saved });
    // Navbar đọc phiên phía trình duyệt, phần đầu trang đọc ở server
    refetch();
    router.refresh();
  }

  return (
    <>
      <form onSubmit={submit} className="flex flex-col gap-6">
        <section className="flex flex-col gap-6 rounded-2xl border border-line bg-surface p-6">
          <h2 className="text-xl leading-8 font-semibold text-ink/90">{t.profile.edit}</h2>

          <div className="flex flex-col gap-1">
            <span className="text-base leading-6 text-ink">{t.profile.photo}</span>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                const dropped = e.dataTransfer.files[0];
                if (dropped) pick(dropped);
              }}
              className={`flex min-h-[244px] flex-col items-center justify-center gap-6 rounded-xl border border-dashed border-black/23 p-6 text-center transition-colors ${
                dragging ? "border-primary bg-primary-50" : ""
              }`}
            >
              {preview ? (
                <div className="relative">
                  <UserAvatar name={user.name} image={preview} size={120} />
                  <button
                    type="button"
                    aria-label={t.profile.removePhoto}
                    onClick={() => showFile(null)}
                    className="absolute top-1 right-1 flex size-6 items-center justify-center rounded-full bg-black/75"
                  >
                    <Image src="/images/admin/x.svg" alt="" width={12} height={12} />
                  </button>
                </div>
              ) : (
                <UserAvatar name={user.name} size={120} />
              )}
              <p className="text-base leading-6 text-ink/60">
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="font-semibold text-primary underline-offset-2 hover:underline"
                >
                  {t.profile.chooseFile}
                </button>{" "}
                {t.profile.toUpload}
              </p>
              <input
                ref={inputRef}
                type="file"
                accept={IMAGE_TYPES.join(",")}
                className="hidden"
                onChange={(e) => {
                  const picked = e.target.files?.[0];
                  e.target.value = "";
                  if (picked) pick(picked);
                }}
              />
            </div>
          </div>

          <label className="flex flex-col gap-1">
            <span className="text-base leading-6 text-ink">{t.contact.email}</span>
            <input value={user.email} disabled className={`${inputClass} bg-ink/4 text-ink/60`} />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-base leading-6 text-ink">{t.common.fullName}</span>
            <input
              name="name"
              required
              maxLength={80}
              defaultValue={user.name}
              autoComplete="name"
              placeholder={t.common.fillIn}
              className={inputClass}
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-base leading-6 text-ink">
              {t.common.country} <span className="text-[#DC2626]">*</span>
            </span>
            <Select
              name="country"
              required
              defaultValue={user.country}
              placeholder={t.common.chooseCountry}
              options={COUNTRIES.map((country) => ({ value: country, label: country }))}
            />
          </label>
        </section>

        {canDelete && (
          <section className="flex flex-col items-start gap-6 rounded-2xl border border-line bg-surface p-6">
            <h2 className="text-xl leading-8 font-semibold text-ink/90">{t.profile.deleteTitle}</h2>
            <p className="text-base leading-6 text-ink">{t.profile.deleteText}</p>
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="rounded-lg border border-line px-4 py-2.5 font-roboto text-sm leading-5 font-medium text-[#D32F2F] transition-colors hover:bg-[#D32F2F]/4"
            >
              {t.profile.deleteButton}
            </button>
          </section>
        )}

        <div className="flex flex-wrap items-center justify-end gap-4">
          {message && (
            <p
              role={message.error ? "alert" : "status"}
              className={`text-sm ${message.error ? "text-[#DC2626]" : "text-secondary"}`}
            >
              {message.text}
            </p>
          )}
          <button
            type="submit"
            disabled={busy}
            className="rounded-lg bg-primary px-4 py-2.5 font-roboto text-sm leading-5 font-medium text-white transition-colors hover:bg-primary-700 disabled:opacity-60"
          >
            {busy ? t.common.saving : t.profile.save}
          </button>
        </div>
      </form>
      {confirming && <DeleteAccountModal onClose={() => setConfirming(false)} />}
    </>
  );
}

function DeleteAccountModal({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const { t, href, locale } = useI18n();
  const { refetch } = authClient.useSession();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  async function remove() {
    if (busy) return;
    setBusy(true);
    setError("");
    const response = await fetch(`/api/me?locale=${locale}`, { method: "DELETE" }).catch(() => null);
    if (!response?.ok) {
      const result = (await response?.json().catch(() => null)) as { error?: string } | null;
      setBusy(false);
      return setError(result?.error ?? t.profile.deleteFailed);
    }
    // Cookie phiên đã bị xóa; navbar đọc lại phiên (giờ trống)
    await refetch();
    router.replace(href("/"));
    router.refresh();
  }

  // Render vào body: header dùng backdrop-filter nên sẽ giam phần tử fixed bên trong nó
  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4">
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-account-title"
        aria-describedby="delete-account-text"
        className="w-full max-w-[530px] rounded-2xl bg-surface"
      >
        <div className="flex items-center justify-between gap-4 px-6 pt-6">
          <h2 id="delete-account-title" className="text-2xl leading-8 font-semibold text-ink/90">
            {t.profile.notice}
          </h2>
          <button
            type="button"
            aria-label={t.common.close}
            onClick={onClose}
            className="rounded-lg transition-opacity hover:opacity-70"
          >
            <Image src="/images/admin/close.svg" alt="" width={24} height={24} />
          </button>
        </div>
        <div
          id="delete-account-text"
          className="flex flex-col gap-2 px-6 pt-6 pb-6 text-base leading-[1.7] text-ink/90"
        >
          <p>
            {t.profile.confirmDelete}
            <br />
            {t.profile.confirmDeleteText}
          </p>
          {error && (
            <p role="alert" className="text-sm text-[#DC2626]">
              {error}
            </p>
          )}
        </div>
        <div className="flex items-center justify-end gap-6 border-t border-line p-6">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-3 py-2.5 font-roboto text-sm leading-5 font-medium text-ink/90 transition-colors hover:bg-ink/4"
          >
            {t.common.cancel}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={remove}
            className="flex items-center gap-2 rounded-lg bg-[#D32F2F] px-4 py-2.5 font-roboto text-sm leading-5 font-medium text-white transition-colors hover:bg-[#B71C1C] disabled:opacity-60"
          >
            <Image src="/images/admin/trash.svg" alt="" width={20} height={20} className="invert" />
            {busy ? t.profile.deleting : t.profile.deleteAccount}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
