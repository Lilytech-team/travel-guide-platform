"use client";

import { MODERATION_LABEL, MODERATION_STATUSES, type ModerationStatus } from "@/lib/moderation";
import { useAdminT } from "./admin-locale";

/*
 * Phần giao diện kiểm duyệt dùng chung cho đánh giá và bình luận: tab lọc
 * theo trạng thái, nhãn trạng thái và hai nút Duyệt/Từ chối trên mỗi dòng.
 */

const BADGE_CLASS: Record<ModerationStatus, string> = {
  pending: "bg-[#ffeb78] text-[#4f4700]",
  approved: "bg-[#cdfee1] text-[#0c5132]",
  rejected: "bg-[#fedad9] text-[#8e0b21]",
};

export function ModerationBadge({ status }: { status: ModerationStatus }) {
  const t = useAdminT();
  return (
    <span
      className={`inline-block shrink-0 rounded-lg px-2 py-0.5 text-xs leading-4 font-medium whitespace-nowrap ${BADGE_CLASS[status]}`}
    >
      {t(MODERATION_LABEL[status])}
    </span>
  );
}

export type StatusFilter = ModerationStatus | "all";

/** Tab "Tất cả / Chờ duyệt / Đã duyệt / Bị từ chối" kèm số lượng. */
export function StatusTabs({
  label,
  value,
  onChange,
  statuses,
}: {
  label: string;
  value: StatusFilter;
  onChange: (value: StatusFilter) => void;
  statuses: ModerationStatus[];
}) {
  const t = useAdminT();
  const tabs: { value: StatusFilter; label: string; count: number }[] = [
    { value: "all", label: t("Tất cả"), count: statuses.length },
    ...MODERATION_STATUSES.map((status) => ({
      value: status,
      label: t(MODERATION_LABEL[status]),
      count: statuses.filter((item) => item === status).length,
    })),
  ];
  return (
    <div role="tablist" aria-label={label} className="flex flex-wrap gap-2 border-b border-[#e3e3e3] bg-white px-4">
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          role="tab"
          aria-selected={value === tab.value}
          onClick={() => onChange(tab.value)}
          className={`border-b-2 px-2 py-3 font-roboto text-sm leading-5 transition-colors ${
            value === tab.value
              ? "border-[#303030] font-medium text-[#303030]"
              : "border-transparent text-[#616161] hover:text-[#303030]"
          }`}
        >
          {tab.label}
          <span
            className={`ml-1.5 rounded-full px-1.5 text-xs leading-[18px] ${
              tab.value === "pending" && tab.count > 0 ? "bg-[#b28400] text-white" : "bg-black/6 text-[#616161]"
            }`}
          >
            {tab.count}
          </span>
        </button>
      ))}
    </div>
  );
}

/** Nút Duyệt/Từ chối trên một dòng; ẩn nút ứng với trạng thái hiện tại. */
export function ApproveButtons({
  status,
  name,
  disabled,
  onChange,
}: {
  status: ModerationStatus;
  /** Để đọc cho trình đọc màn hình, đã dịch, vd. "bình luận của An" */
  name: string;
  disabled?: boolean;
  onChange: (status: "approved" | "rejected") => void;
}) {
  const t = useAdminT();
  return (
    <>
      {status !== "approved" ? (
        <button
          type="button"
          aria-label={t("Duyệt {name}", { name })}
          title={t("Duyệt")}
          disabled={disabled}
          onClick={() => onChange("approved")}
          className="rounded-md text-[#29845a] transition-opacity hover:opacity-70 disabled:opacity-40"
        >
          <CheckIcon />
        </button>
      ) : (
        <span className="size-6" />
      )}
      {status !== "rejected" ? (
        <button
          type="button"
          aria-label={t("Từ chối {name}", { name })}
          title={t("Từ chối")}
          disabled={disabled}
          onClick={() => onChange("rejected")}
          className="rounded-md text-[#8e0b21] transition-opacity hover:opacity-70 disabled:opacity-40"
        >
          <XIcon />
        </button>
      ) : (
        <span className="size-6" />
      )}
    </>
  );
}

export function CheckIcon({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="m5 12.5 4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function XIcon({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
