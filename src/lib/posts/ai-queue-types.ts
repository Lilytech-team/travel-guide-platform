/*
 * Kiểu dữ liệu của hàng đợi viết bài bằng AI, dùng chung giữa máy chủ và trang
 * quản trị nên không được import gì của máy chủ.
 */

export type AiJobStatus = "queued" | "running" | "done" | "failed" | "cancelled";

export type AiPostLength = "short" | "medium" | "long";

/** Tuỳ chọn chọn một lần cho cả file, lưu theo từng bài. */
export type AiJobOptions = {
  length: AiPostLength;
  /** Vẽ ảnh bìa */
  cover: boolean;
  /** Số ảnh minh hoạ trong thân bài, 0 là không vẽ */
  images: number;
  /** Dịch thêm bản tiếng Serbia */
  translate: boolean;
  /** Trạng thái bài sau khi viết xong */
  status: "draft" | "pending" | "published";
};

export const DEFAULT_AI_OPTIONS: AiJobOptions = {
  length: "medium",
  cover: true,
  images: 2,
  translate: false,
  status: "draft",
};

export const AI_LENGTH_LABEL: Record<AiPostLength, string> = {
  short: "Ngắn (~800 từ)",
  medium: "Vừa (~1.300 từ)",
  long: "Dài (~2.200 từ)",
};

export const AI_JOB_STATUS_LABEL: Record<AiJobStatus, string> = {
  queued: "Đang chờ",
  running: "Đang viết",
  done: "Đã xong",
  failed: "Lỗi",
  cancelled: "Đã huỷ",
};

/** Một bài trong hàng đợi như trang quản trị thấy. */
export type AiJobRow = {
  id: string;
  title: string;
  keyword: string;
  note: string;
  category: string;
  status: AiJobStatus;
  /** Bước đang làm khi `running`, vd. "Đang vẽ 2 ảnh minh hoạ" */
  step: string;
  error: string;
  /** Lỗi nhỏ không làm hỏng bài, vd. không vẽ được ảnh bìa */
  warning: string;
  options: AiJobOptions;
  postId: string | null;
  usd: number;
  tokens: number;
  createdBy: string;
  /** ISO */
  createdAt: string;
  startedAt: string | null;
  finishedAt: string | null;
};

/** Một dòng đọc từ file Excel. */
export type AiSheetRow = { line: number; title: string; category: string; keyword: string; note: string };

/** Tối đa số bài mỗi lần đưa vào hàng đợi. */
export const MAX_AI_ROWS = 200;
