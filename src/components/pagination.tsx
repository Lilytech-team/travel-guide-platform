import Image from "next/image";
import { useI18n } from "./i18n-provider";

export function pageItems(page: number, pageCount: number): (number | "…")[] {
  if (pageCount <= 5) return Array.from({ length: pageCount }, (_, i) => i + 1);
  const start = Math.max(2, Math.min(page - 1, pageCount - 3));
  const end = Math.min(pageCount - 1, Math.max(page + 1, 4));
  const items: (number | "…")[] = [1];
  if (start > 2) items.push("…");
  for (let i = start; i <= end; i++) items.push(i);
  if (end < pageCount - 1) items.push("…");
  items.push(pageCount);
  return items;
}

type PaginationProps = {
  label: string;
  page: number;
  pageCount: number;
  onChange: (page: number) => void;
  className?: string;
};

/** Chỉ dùng trong Client Component (đọc bản dịch bằng `useI18n`). */
export function Pagination({ label, page, pageCount, onChange, className = "py-6" }: PaginationProps) {
  const { t } = useI18n();
  const base = "flex size-10 items-center justify-center rounded text-sm leading-[1.43]";
  const idle = `${base} border border-line bg-ink/4 text-ink/90 transition-colors hover:border-primary`;

  return (
    <nav aria-label={label} className={`flex items-center justify-end gap-2 sm:gap-4 ${className}`}>
      <button
        type="button"
        aria-label={t.common.previousPage}
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
        className={`${idle} disabled:cursor-not-allowed disabled:opacity-40`}
      >
        <Image src="/images/icon-caret-left.svg" alt="" width={24} height={24} />
      </button>
      {pageItems(page, pageCount).map((item, i) =>
        item === "…" ? (
          <span key={`gap-${i}`} className={`${base} border border-line bg-ink/4 text-ink/90`}>
            ...
          </span>
        ) : (
          <button
            key={item}
            type="button"
            aria-current={item === page ? "page" : undefined}
            onClick={() => onChange(item)}
            className={item === page ? `${base} bg-primary-500 text-white` : idle}
          >
            {item}
          </button>
        ),
      )}
      <button
        type="button"
        aria-label={t.common.nextPage}
        disabled={page === pageCount}
        onClick={() => onChange(page + 1)}
        className={`${idle} disabled:cursor-not-allowed disabled:opacity-40`}
      >
        <Image src="/images/icon-caret-right.svg" alt="" width={24} height={24} />
      </button>
    </nav>
  );
}
