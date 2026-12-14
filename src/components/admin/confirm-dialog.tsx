"use client";

import Image from "next/image";
import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { adminButtonClass } from "./admin-header";
import { useAdminT } from "./admin-locale";
import { useModalExit } from "./use-modal-exit";

export type ConfirmOptions = {
  title: string;
  message?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  /** Nút xác nhận màu đỏ cho thao tác xoá / gỡ */
  danger?: boolean;
};

export type AlertOptions = {
  title: string;
  message?: ReactNode;
  /** Mặc định "Đã hiểu" */
  okLabel?: string;
};

export type TextOptions = ConfirmOptions & {
  label?: string;
  placeholder?: string;
  defaultValue?: string;
  /** Ô nhập nhiều dòng (Ctrl/⌘ + Enter để gửi) */
  multiline?: boolean;
  /** Bắt buộc nhập (mặc định có) */
  required?: boolean;
};

type Pending =
  | { kind: "confirm"; options: ConfirmOptions; resolve: (value: boolean) => void }
  | { kind: "alert"; options: AlertOptions; resolve: () => void }
  | { kind: "text"; options: TextOptions; resolve: (value: string | null) => void };

// Một popup dùng chung cho cả trang quản trị: các hàm bên dưới đặt câu hỏi, `ConfirmHost`
// (gắn một lần ở layout) hiển thị nó.
let pending: Pending | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((listener) => listener());

/** Huỷ câu đang hỏi (nếu có) rồi hiện câu mới */
function open(next: Pending) {
  cancelPending();
  pending = next;
  emit();
}

function cancelPending() {
  const current = pending;
  pending = null;
  if (!current) return;
  if (current.kind === "confirm") current.resolve(false);
  else if (current.kind === "text") current.resolve(null);
  else current.resolve();
}

/**
 * Popup xác nhận thay cho `window.confirm`:
 *   if (!(await askConfirm({ title: "Xóa bài viết?", danger: true }))) return;
 */
export function askConfirm(options: ConfirmOptions): Promise<boolean> {
  return new Promise((resolve) => open({ kind: "confirm", options, resolve }));
}

/** Popup thông báo thay cho `window.alert`; resolve khi người dùng đóng. */
export function showAlert(options: AlertOptions | string): Promise<void> {
  const opts = typeof options === "string" ? { title: options } : options;
  return new Promise((resolve) => open({ kind: "alert", options: opts, resolve }));
}

/** Popup nhập chữ thay cho `window.prompt`; trả về chuỗi đã trim, hoặc `null` khi huỷ. */
export function askText(options: TextOptions): Promise<string | null> {
  return new Promise((resolve) => open({ kind: "text", options, resolve }));
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Gắn một lần trong layout quản trị. */
export function ConfirmHost() {
  const t = useAdminT();
  const current = useSyncExternalStore(
    subscribe,
    () => pending,
    () => null,
  );
  // Rời trang (hoặc host bị gỡ) khi đang hỏi thì coi như huỷ
  useEffect(() => () => cancelPending(), []);
  if (!current) return null;

  const finish = (apply: () => void) => {
    if (pending !== current) return;
    pending = null;
    apply();
    emit();
  };

  if (current.kind === "confirm") {
    const { options, resolve } = current;
    return <Dialog {...options} onCancel={() => finish(() => resolve(false))} onConfirm={() => finish(() => resolve(true))} />;
  }
  if (current.kind === "alert") {
    const { options, resolve } = current;
    const close = () => finish(resolve);
    return <Dialog title={options.title} message={options.message} confirmLabel={options.okLabel ?? t("Đã hiểu")} hideCancel onCancel={close} onConfirm={close} />;
  }
  const { options, resolve } = current;
  return (
    <Dialog
      {...options}
      text={options}
      onCancel={() => finish(() => resolve(null))}
      onConfirm={(value) => finish(() => resolve(value ?? ""))}
    />
  );
}

function Dialog({
  title,
  message,
  confirmLabel,
  cancelLabel,
  danger,
  hideCancel,
  text,
  onCancel,
  onConfirm,
}: ConfirmOptions & {
  hideCancel?: boolean;
  text?: TextOptions;
  onCancel: () => void;
  onConfirm: (value?: string) => void;
}) {
  const t = useAdminT();
  const exitRef = useModalExit<HTMLDivElement>();
  const [value, setValue] = useState(text?.defaultValue ?? "");
  const trimmed = value.trim();
  const blocked = Boolean(text) && text?.required !== false && !trimmed;
  const submit = () => {
    if (blocked) return;
    onConfirm(text ? trimmed : undefined);
  };

  useEffect(() => {
    // Bắt ở pha capture để Esc không đóng luôn modal bên dưới
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      onCancel();
    };
    window.addEventListener("keydown", onKey, true);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey, true);
      document.body.style.overflow = previous;
    };
  }, [onCancel]);

  const confirmClass = danger
    ? adminButtonClass("primary").replace("bg-[#303030]", "bg-[#c70a24]").replace("hover:bg-[#1a1a1a]", "hover:bg-[#b71c1c]")
    : adminButtonClass("primary");
  const fieldClass =
    "mt-1.5 w-full rounded-lg border border-black/20 px-3 py-2 text-sm leading-6 text-[#303030] outline-none transition-colors placeholder:text-black/40 focus:border-[#005bd3] focus:ring-2 focus:ring-[#005bd3]/20";

  return createPortal(
    <div
      ref={exitRef}
      onMouseDown={(e) => e.target === e.currentTarget && onCancel()}
      className="fixed inset-0 z-[110] flex items-start justify-center overflow-y-auto animate-fade-in bg-black/20 backdrop-blur-[5px] sm:bg-white/50 sm:px-4 sm:py-10 sm:pt-32"
    >
      <form
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="w-full max-w-[440px] rounded-t-2xl bg-white max-sm:mt-auto max-sm:animate-sheet-up sm:animate-pop-in sm:rounded-xl shadow-[0_7px_8px_-4px_rgba(0,0,0,0.2),0_12px_17px_2px_rgba(0,0,0,0.14),0_5px_22px_4px_rgba(0,0,0,0.12)]"
      >
        <div className="flex items-start justify-between gap-4 px-4 pt-5 sm:px-6 sm:pt-6">
          <h2 id="confirm-dialog-title" className="text-lg leading-7 font-semibold text-[#303030] sm:text-xl">
            {title}
          </h2>
          <button type="button" aria-label={t("Đóng")} onClick={onCancel} className="shrink-0 rounded-lg transition-opacity hover:opacity-70">
            <Image src="/images/admin/close.svg" alt="" width={24} height={24} />
          </button>
        </div>
        {message && <div className="px-4 pt-2 text-sm leading-6 text-black/70 sm:px-6">{message}</div>}
        {text && (
          <label className="block px-4 pt-3 text-sm font-medium text-black/70 sm:px-6">
            {text.label}
            {text.multiline ? (
              <textarea
                autoFocus
                rows={3}
                value={value}
                placeholder={text.placeholder}
                onChange={(e) => setValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                    e.preventDefault();
                    submit();
                  }
                }}
                className={`${fieldClass} resize-y`}
              />
            ) : (
              <input autoFocus value={value} placeholder={text.placeholder} onChange={(e) => setValue(e.target.value)} className={fieldClass} />
            )}
          </label>
        )}
        <div className="mt-5 flex items-center justify-end gap-3 border-t border-[#e3e3e3] p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6 max-sm:[&>button]:h-11 max-sm:[&>button]:flex-1">
          {!hideCancel && (
            <button type="button" onClick={onCancel} className={adminButtonClass("neutral")}>
              {cancelLabel ?? t("Hủy bỏ")}
            </button>
          )}
          <button type="submit" autoFocus={!text} disabled={blocked} className={`${confirmClass} disabled:cursor-not-allowed disabled:opacity-50`}>
            {confirmLabel ?? t("Xác nhận")}
          </button>
        </div>
      </form>
    </div>,
    document.body,
  );
}
