"use client";

import Image from "next/image";
import { pageItems } from "@/components/pagination";
import { PAGE_SIZES } from "@/lib/admin/table";
import { useAdminT } from "./admin-locale";

type PageNavProps = {
  label: string;
  page: number;
  pageCount: number;
  onChange: (page: number) => void;
};

export function PageNav({ label, page, pageCount, onChange }: PageNavProps) {
  return (
    <nav aria-label={label} className="flex items-center gap-1">
      <PageArrow direction="left" disabled={page === 1} onClick={() => onChange(page - 1)} />
      {pageItems(page, pageCount).map((item, i) =>
        item === "…" ? (
          <span key={`gap-${i}`} className="flex size-8 items-center justify-center font-roboto text-xs text-black/60">
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            aria-current={item === page ? "page" : undefined}
            onClick={() => onChange(item)}
            className={`flex size-8 items-center justify-center rounded-lg font-roboto text-xs leading-4 font-medium transition-colors ${
              item === page ? "border border-[#2563eb] text-[#2563eb]" : "text-black/60 hover:bg-black/4"
            }`}
          >
            {item}
          </button>
        ),
      )}
      <PageArrow direction="right" disabled={page === pageCount} onClick={() => onChange(page + 1)} />
    </nav>
  );
}

function PageArrow({ direction, disabled, onClick }: { direction: "left" | "right"; disabled: boolean; onClick: () => void }) {
  const t = useAdminT();
  return (
    <button
      type="button"
      aria-label={direction === "left" ? t("Trang trước") : t("Trang sau")}
      disabled={disabled}
      onClick={onClick}
      className="flex size-8 items-center justify-center rounded-lg transition-colors hover:bg-black/4 disabled:cursor-not-allowed disabled:opacity-40"
    >
      <Image src={`/images/icon-caret-${direction}.svg`} alt="" width={16} height={16} />
    </button>
  );
}

export function PageSizeSelect({ value, onChange }: { value: number; onChange: (size: number) => void }) {
  const t = useAdminT();
  return (
    <label className="relative flex h-8 items-stretch overflow-hidden rounded border border-[#d9d9d9] bg-white font-roboto text-sm text-black/90">
      <span className="sr-only">{t("Số dòng mỗi trang")}</span>
      <select
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="cursor-pointer appearance-none bg-transparent pr-10 pl-3 outline-none"
      >
        {PAGE_SIZES.map((n) => (
          <option key={n} value={String(n)}>
            {t("Hiển thị {n} dòng mỗi trang", { n })}
          </option>
        ))}
      </select>
      <span className="pointer-events-none absolute inset-y-0 right-0 flex w-8 items-center justify-center bg-[#737387]/13">
        <Image src="/images/admin/page-size-caret.svg" alt="" width={20} height={20} />
      </span>
    </label>
  );
}
