import type { ModerationStatus } from "@/lib/db/schema";

export type { ModerationStatus };

/** Nhãn trạng thái kiểm duyệt của đánh giá và bình luận. */
export const MODERATION_LABEL: Record<ModerationStatus, string> = {
  pending: "Chờ duyệt",
  approved: "Đã duyệt",
  rejected: "Bị từ chối",
};

export const MODERATION_STATUSES = Object.keys(MODERATION_LABEL) as ModerationStatus[];

export function isModerationStatus(value: unknown): value is ModerationStatus {
  return MODERATION_STATUSES.includes(value as ModerationStatus);
}

/** `ids` (tối đa 500) và trạng thái mới trong body gửi lên; chuỗi lỗi khi không hợp lệ. */
export function readStatusChange(body: unknown) {
  const { ids, status } = (body ?? {}) as { ids?: unknown; status?: unknown };
  const list = Array.isArray(ids) ? ids.filter((id): id is string => typeof id === "string").slice(0, 500) : [];
  if (!list.length) return "Chưa chọn mục nào.";
  if (!isModerationStatus(status) || status === "pending") return "Trạng thái không hợp lệ.";
  return { ids: list, status };
}
