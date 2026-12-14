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
      className={`flex size-[18px] shrink-0 items-center justify-center rounded-[5px] border transition-colors ${
        on ? "border-[#303030] bg-[#303030]" : "border-[#8a8a8a] bg-white hover:border-[#303030]"
      }`}
    >
      {checked && <Image src="/images/admin/check.svg" alt="" width={12} height={12} />}
      {!checked && indeterminate && <span className="h-0.5 w-2 rounded bg-white" />}
    </button>
  );
}

/** Ô vuông chỉ để hiển thị, dùng khi cả hàng đã xử lý click */
export function CheckboxBox({ checked }: { checked: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`flex size-[18px] shrink-0 items-center justify-center rounded-[5px] border ${
        checked ? "border-[#303030] bg-[#303030]" : "border-[#8a8a8a] bg-white"
      }`}
    >
      {checked && <Image src="/images/admin/check.svg" alt="" width={12} height={12} />}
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
      className={`relative h-[26px] w-12 shrink-0 rounded-full transition-colors ${checked ? "bg-[#303030]" : "bg-black/12"}`}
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
      className={`flex h-9 items-center gap-2 rounded-lg border border-[#8a8a8a] bg-white px-3 transition-colors hover:border-[#616161] focus-within:border-[#005bd3] focus-within:ring-1 focus-within:ring-[#005bd3] lg:h-8 ${wrapperClassName}`}
    >
      <input
        type="search"
        className="min-w-0 flex-1 bg-transparent text-sm leading-5 text-[#303030] outline-none placeholder:text-[#616161]"
        {...props}
      />
      <Image src="/images/admin/search.svg" alt="" width={18} height={18} className="shrink-0 opacity-70" />
    </label>
  );
}

export const fieldClass =
  "h-10 w-full rounded-lg border border-[#8a8a8a] bg-white px-3 text-base leading-6 text-[#303030] outline-none transition-colors placeholder:text-[#8a8a8a] hover:border-[#616161] focus:border-[#005bd3] focus:ring-1 focus:ring-[#005bd3] lg:h-9 lg:text-sm";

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
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm leading-5 font-medium text-[#303030]">
        {label}
        {required && <span className="text-[#c70a24]"> *</span>}
      </label>
      {children}
      {hint && <p className="text-xs leading-[17px] text-[#616161]">{hint}</p>}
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
    <section className={`flex flex-col gap-4 rounded-xl bg-white shadow-card ${dense ? "p-4" : "p-4 lg:p-5"}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-sm leading-5 font-semibold text-[#303030]">{title}</h2>
          {subtitle && <p className="text-sm leading-5 text-[#616161]">{subtitle}</p>}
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
  return <p className="p-4 font-roboto text-sm text-[#616161]">{children ?? t("Bạn không có quyền xem trang này.")}</p>;
}

export type BadgeTone = "success" | "attention" | "info" | "critical" | "neutral";

const BADGE_TONE: Record<BadgeTone, string> = {
  success: "bg-[#cdfee1] text-[#0c5132]",
  attention: "bg-[#ffeb78] text-[#4f4700]",
  info: "bg-[#e0f0ff] text-[#00527c]",
  critical: "bg-[#fedad9] text-[#8e0b21]",
  neutral: "bg-[#e3e3e3] text-[#616161]",
};

/** Nhãn trạng thái dạng viên thuốc như Shopify Polaris. */
export function Badge({ tone = "neutral", children }: { tone?: BadgeTone; children: React.ReactNode }) {
  return (
    <span className={`inline-flex shrink-0 items-center rounded-lg px-2 py-0.5 text-xs leading-4 font-medium ${BADGE_TONE[tone]}`}>
      {children}
    </span>
  );
}
