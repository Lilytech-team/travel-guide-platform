"use client";

import Image from "next/image";
import { useAdminT } from "./admin-locale";

type CheckboxProps = {
  checked: boolean;
  /** Một phần được chọn (ô chọn tất cả) */
  indeterminate?: boolean;
  onChange: (checked: boolean) => void;
  label: string;
};

export function Checkbox({ checked, indeterminate, onChange, label }: CheckboxProps) {
  const on = checked || indeterminate;
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={indeterminate ? "mixed" : checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`flex size-6 shrink-0 items-center justify-center rounded border-2 transition-colors ${
        on ? "border-[#2563eb] bg-[#2563eb]" : "border-black/60 bg-white hover:border-black/90"
      }`}
    >
      {checked && <Image src="/images/admin/check.svg" alt="" width={16} height={16} />}
      {!checked && indeterminate && <span className="h-0.5 w-3 rounded bg-white" />}
    </button>
  );
}

/** Ô vuông chỉ để hiển thị, dùng khi cả hàng đã xử lý click */
export function CheckboxBox({ checked }: { checked: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`flex size-6 shrink-0 items-center justify-center rounded border-2 ${
        checked ? "border-[#2563eb] bg-[#2563eb]" : "border-black/60 bg-white"
      }`}
    >
      {checked && <Image src="/images/admin/check.svg" alt="" width={16} height={16} />}
    </span>
  );
}

type SwitchProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
};

export function Switch({ checked, onChange, label }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-[26px] w-12 shrink-0 rounded-full transition-colors ${checked ? "bg-[#2563eb]" : "bg-black/12"}`}
    >
      <span
        className={`absolute top-[3px] left-[3px] size-5 rounded-full bg-white shadow-sm transition-transform ${
          checked ? "translate-x-[22px]" : ""
        }`}
      />
    </button>
  );
}

type SearchInputProps = React.InputHTMLAttributes<HTMLInputElement> & { wrapperClassName?: string };

export function SearchInput({ wrapperClassName = "", ...props }: SearchInputProps) {
  return (
    <label
      className={`flex h-10 items-center gap-2 rounded-xl border border-black/23 bg-white px-4 transition-colors focus-within:border-[#2563eb] ${wrapperClassName}`}
    >
      <input
        type="search"
        className="min-w-0 flex-1 bg-transparent font-roboto text-sm leading-5 text-black/90 outline-none placeholder:text-black/60"
        {...props}
      />
      <Image src="/images/admin/search.svg" alt="" width={24} height={24} className="shrink-0" />
    </label>
  );
}

export const fieldClass =
  "h-10 w-full rounded-xl border border-black/23 bg-white px-3.5 text-base leading-6 text-black/90 outline-none transition-colors placeholder:text-black/60 hover:border-black/60 focus:border-[#2563eb]";

type FieldProps = {
  label: string;
  htmlFor?: string;
  required?: boolean;
  /** Dòng gợi ý nhỏ dưới ô nhập */
  hint?: React.ReactNode;
  children: React.ReactNode;
};

export function Field({ label, htmlFor, required, hint, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={htmlFor} className="text-base leading-6 font-bold text-black/90">
        {label}
        {required && <span className="text-[#d32f2f]"> *</span>}
      </label>
      {children}
      {hint && <p className="text-xs leading-[17px] text-black/60">{hint}</p>}
    </div>
  );
}

type CardProps = {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  /** Đệm 16px thay vì 24px */
  dense?: boolean;
  children: React.ReactNode;
};

export function Card({ title, subtitle, action, dense, children }: CardProps) {
  return (
    <section className={`flex flex-col gap-4 rounded-2xl border border-black/12 bg-white ${dense ? "p-4" : "p-6"}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-xl leading-[30px] font-medium text-black/90">{title}</h2>
          {subtitle && <p className="text-sm leading-5 text-black/60">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

/** Câu báo trên trang quản trị khi vai trò không được xem hoặc làm việc đó. */
// Là client component để câu mặc định theo ngôn ngữ quản trị; trang server truyền `children` đã dịch.
export function NoAccess({ children }: { children?: React.ReactNode }) {
  const t = useAdminT();
  return <p className="p-4 font-roboto text-sm text-black/60">{children ?? t("Bạn không có quyền xem trang này.")}</p>;
}
