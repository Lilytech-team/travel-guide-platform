/*
 * Kiểu dữ liệu của module internal link, dùng chung giữa máy chủ và trang
 * `/admin/internal-links` nên không import gì của máy chủ.
 */
import type { PostStatus } from "@/lib/db/schema";

/** Số bài tối đa trong một lần bấm "Gắn link" hàng loạt. */
export const MAX_BATCH = 50;

export type InternalLinkSettings = {
  /** Tự gắn link (gồm cả chiều ngược) ngay khi hàng đợi AI viết xong một bài. */
  autoAfterAi: boolean;
  /** Link tên thương hiệu trong bài về trang chủ. */
  homepage: boolean;
  /** Link từ khoá của bài về chính bài (ít giá trị SEO, mặc định tắt). */
  self: boolean;
  /** Số link tối đa từ bài tới bài liên quan mỗi lần gắn. */
  related: number;
  /** Số bài cũ tối đa được chèn link trỏ về bài này mỗi lần gắn. */
  reverse: number;
  /** Bài đã có ngần này link vào thì không nhận thêm. */
  maxIncoming: number;
  /** Độ giống nhau tối thiểu (0–1) để coi hai bài là liên quan. */
  minScore: number;
};

export const INTERNAL_LINK_DEFAULTS: InternalLinkSettings = {
  autoAfterAi: false,
  homepage: true,
  self: false,
  related: 3,
  reverse: 3,
  maxIncoming: 15,
  minScore: 0.3,
};

/** Giới hạn cho các ô số trong form cài đặt; máy chủ kẹp giá trị vào đây. */
export const SETTING_LIMITS = {
  related: [0, 5],
  reverse: [0, 5],
  maxIncoming: [1, 100],
  minScore: [0.1, 0.9],
} as const;

/** Một dòng trong bảng internal link. */
export type LinkRow = {
  id: string;
  title: string;
  slug: string;
  status: PostStatus;
  /** Số bài khác mà bài này link tới. */
  outgoing: number;
  /** Số bài khác link tới bài này; 0 là chưa bài nào link tới. */
  incoming: number;
  /** Bài có link về trang chủ không. */
  homepage: boolean;
  /** ISO, lần gần nhất chạy gắn link cho bài. */
  linkedAt: string | null;
  createdAt: string;
};

export type LinkKind = "homepage" | "self" | "related" | "reverse";

export const LINK_KIND_LABEL: Record<LinkKind, string> = {
  homepage: "Trang chủ",
  self: "Self-link",
  related: "Link ra",
  reverse: "Link vào",
};

/** Một link đề xuất: chèn `anchor` trong bài `sourceId` thành link tới `href`. */
export type LinkProposal = {
  kind: LinkKind;
  sourceId: string;
  sourceTitle: string;
  href: string;
  targetTitle: string;
  anchor: string;
  /** Đoạn văn chứa anchor, để người duyệt đọc ngữ cảnh. */
  context: string;
  score?: number;
  reason?: string;
};

/** Một link đang có trong bài. `postId`: bài ở đầu kia (null khi là trang chủ hoặc trang khác). */
export type LinkRef = { postId: string | null; title: string; href: string; anchor: string };

export type LinkDetail = { outgoing: LinkRef[]; incoming: LinkRef[] };

/** Kết quả gắn link cho một bài trong hàng đợi. */
export type RunResult = {
  applied: number;
  byKind: Record<LinkKind, number>;
  warnings: string[];
};
