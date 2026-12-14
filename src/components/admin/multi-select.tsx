"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import type { SelectOption } from "@/components/ui/select";
import { useAdminT } from "./admin-locale";
import { CheckboxBox, SearchInput } from "./admin-ui";

type MultiSelectProps = {
  name: string;
  options: SelectOption[];
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
  /** Nhãn ô tìm kiếm cho trình đọc màn hình */
  searchLabel?: string;
  emptyText?: string;
  /** Thay kiểu thẻ của mục đã chọn */
  chipClassName?: string;
};

const CHIP_CLASS =
  "rounded-lg border border-[#8a8a8a] bg-[#f1f1f1] px-2 py-0.5 text-sm leading-5 font-medium text-[#303030]";

export function MultiSelect({
  name,
  options,
  value,
  onChange,
  placeholder,
  searchLabel,
  emptyText,
  chipClassName = CHIP_CLASS,
}: MultiSelectProps) {
  const t = useAdminT();
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const keyword = query.trim().toLowerCase();
  const filtered = keyword ? options.filter((option) => option.label.toLowerCase().includes(keyword)) : options;

  const toggle = (option: string) =>
    onChange(value.includes(option) ? value.filter((item) => item !== option) : [...value, option]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-panel`}
        onClick={() => setOpen((v) => !v)}
        className={`flex min-h-10 w-full items-center gap-2 rounded-lg border bg-white py-1.5 pr-3.5 pl-2.5 text-left transition-colors ${
          open ? "border-[#303030]" : "border-[#8a8a8a] hover:border-black/60"
        }`}
      >
        <span className="flex flex-1 flex-wrap gap-2">
          {value.length === 0 ? (
            <span className="px-1 text-base leading-6 text-[#616161]">{placeholder}</span>
          ) : (
            value.map((item) => (
              <span key={item} className={chipClassName}>
                {options.find((option) => option.value === item)?.label ?? item}
              </span>
            ))
          )}
        </span>
        <Image
          src="/images/admin/caret-down-lg.svg"
          alt=""
          width={24}
          height={24}
          className={`shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {value.map((item) => (
        <input key={item} type="hidden" name={name} value={item} />
      ))}

      {open && (
        <div
          id={`${id}-panel`}
          className="absolute inset-x-0 top-full z-30 mt-1 rounded-lg bg-white py-2 shadow-[0_12px_28px_rgba(12,12,13,0.12),0_4px_4px_rgba(12,12,13,0.05)]"
        >
          <div className="px-4 py-2">
            <SearchInput
              autoFocus
              aria-label={searchLabel ?? t("Tìm sản phẩm")}
              placeholder={t("Tìm kiếm")}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <ul role="listbox" aria-multiselectable="true" className="max-h-60 overflow-y-auto">
            {filtered.map((option) => {
              const checked = value.includes(option.value);
              return (
                <li
                  key={option.value}
                  role="option"
                  aria-selected={checked}
                  onClick={() => toggle(option.value)}
                  className="flex h-10 cursor-pointer items-center gap-2 px-4 font-roboto text-sm leading-5 text-black transition-colors hover:bg-[#f5f5f5]"
                >
                  <CheckboxBox checked={checked} />
                  {option.label}
                </li>
              );
            })}
            {filtered.length === 0 && (
              <li className="px-4 py-2.5 font-roboto text-sm leading-5 text-[#616161]">{emptyText ?? t("Không tìm thấy sản phẩm")}</li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
