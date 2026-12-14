"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Select } from "@/components/ui/select";
import { COUNTRIES } from "@/data/countries";
import type { Role } from "@/lib/roles/types";
import type { AccountInput, AccountKind, AccountRow } from "@/lib/users/types";
import { AdminButton } from "./admin-header";
import { useAdminT } from "./admin-locale";
import { useModalExit } from "./use-modal-exit";
import { Field, fieldClass } from "./admin-ui";
import { DropZone, uploadMedia } from "./editor-modals";

type AccountModalProps = {
  kind: AccountKind;
  /** Vai trò nhân sự chọn được */
  roles: Role[];
  /** Không có thì là tạo mới */
  account?: AccountRow;
  /** Đang sửa chính mình: không đổi được vai trò */
  isSelf: boolean;
  onClose: () => void;
  /** Lưu lên máy chủ; trả về lỗi để hiện trong modal, null khi đã lưu */
  onSave: (account: AccountInput) => Promise<string | null>;
  /** Chỉ có khi sửa người khác; trả về true khi đã xóa */
  onDelete?: () => Promise<boolean>;
};

const COUNTRY_OPTIONS = COUNTRIES.map((country) => ({ value: country, label: country }));

export function AccountModal({ kind, roles, account, isSelf, onClose, onSave, onDelete }: AccountModalProps) {
  const t = useAdminT();
  const editing = Boolean(account);
  const staff = kind === "staff";
  const [name, setName] = useState(account?.name ?? "");
  const [email, setEmail] = useState(account?.email ?? "");
  const [country, setCountry] = useState(account?.country ?? "");
  const [role, setRole] = useState(staff ? (account?.role ?? "") : "");
  const selectedRole = roles.find((item) => item.id === role);
  const [password, setPassword] = useState("");
  const [image, setImage] = useState(account?.image ?? null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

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

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || uploading) return;
    if (!name.trim()) return setError(t("Hãy nhập họ và tên."));
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError(t("Email không hợp lệ."));
    if (staff && !role) return setError(t("Hãy chọn vai trò."));
    if (staff && !editing && !password) return setError(t("Nhân sự cần có mật khẩu để đăng nhập."));
    if (password && password.length < 8) return setError(t("Mật khẩu cần ít nhất 8 ký tự."));
    setBusy(true);
    setError(null);
    const failure = await onSave({
      name: name.trim(),
      email: email.trim(),
      password,
      role: staff ? role : "user",
      country: staff ? null : country || null,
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

  const nameField = (
    <Field label={t("Họ và tên")} htmlFor="account-name">
      <input
        id="account-name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder={t("Điền thông tin")}
        className={fieldClass}
      />
    </Field>
  );
  const emailField = (
    <Field label={t("Email")} htmlFor="account-email">
      <input
        id="account-email"
        type="email"
        autoComplete="off"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder={t("Điền thông tin")}
        className={fieldClass}
      />
    </Field>
  );

  const exitRef = useModalExit<HTMLDivElement>();
  // Render vào body để lớp phủ che cả sidebar và header dính
  return createPortal(
    <div ref={exitRef} className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto animate-fade-in bg-black/20 backdrop-blur-[5px] sm:bg-white/50 sm:px-4 sm:py-10 sm:pt-[78px]">
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="account-modal-title"
        onSubmit={submit}
        className="w-full max-w-[648px] rounded-t-2xl bg-white max-sm:mt-auto max-sm:animate-sheet-up sm:animate-pop-in sm:rounded-xl shadow-[0_7px_8px_-4px_rgba(0,0,0,0.2),0_12px_17px_2px_rgba(0,0,0,0.14),0_5px_22px_4px_rgba(0,0,0,0.12)]"
      >
        <div className="flex items-center justify-end gap-2 px-4 pt-4 pb-1 max-sm:flex-row-reverse sm:items-end sm:justify-between sm:gap-4 sm:px-6 sm:pt-6 sm:pb-4">
          <h2 id="account-modal-title" className="text-xl leading-8 font-semibold text-[#303030] sm:text-2xl">
            {editing
              ? staff
                ? t("Chỉnh sửa nhân sự")
                : t("Chỉnh sửa người dùng")
              : staff
                ? t("Tạo nhân sự mới")
                : t("Tạo người dùng mới")}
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
          <Field label={t("Ảnh hồ sơ")}>
            <DropZone
              kind="image"
              value={image}
              uploading={uploading}
              onPick={pickImage}
              onClear={() => setImage(null)}
            />
          </Field>
          {staff ? (
            <>
              <div className="grid gap-6 sm:grid-cols-[1fr_246px]">
                {nameField}
                <Field label={t("Vai trò")} hint={isSelf ? t("Bạn không thể tự đổi vai trò của mình.") : undefined}>
                  {isSelf ? (
                    <input value={selectedRole ? t(selectedRole.name) : role} disabled className={`${fieldClass} bg-[#f1f1f1]`} />
                  ) : (
                    <Select
                      name="role"
                      size="field"
                      placeholder={t("Chọn một vai trò")}
                      defaultValue={role}
                      options={roles.map((item) => ({ value: item.id, label: t(item.name) }))}
                      onChange={setRole}
                    />
                  )}
                </Field>
              </div>
              {/* Nhân sự đăng nhập trang quản trị bằng email và mật khẩu này */}
              <div className="grid gap-6 sm:grid-cols-2">
                {emailField}
                <Field
                  label={editing ? t("Mật khẩu mới") : t("Mật khẩu")}
                  htmlFor="account-password"
                  hint={editing ? t("Bỏ trống để giữ mật khẩu hiện tại.") : t("Ít nhất 8 ký tự.")}
                >
                  <input
                    id="account-password"
                    type="password"
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={editing ? "••••••••" : t("Điền thông tin")}
                    className={fieldClass}
                  />
                </Field>
              </div>
              {selectedRole?.description && (
                <p className="-mt-2 font-roboto text-sm leading-5 text-[#616161]">{t(selectedRole.description)}</p>
              )}
            </>
          ) : (
            <>
              {nameField}
              <div className="grid gap-6 sm:grid-cols-2">
                {emailField}
                <Field label={t("Quốc gia")}>
                  <Select
                    name="country"
                    size="field"
                    placeholder={t("Chọn quốc gia")}
                    defaultValue={country}
                    options={COUNTRY_OPTIONS}
                    onChange={setCountry}
                  />
                </Field>
              </div>
            </>
          )}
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
