import type { ModerationStatus } from "@/lib/moderation";

export const MAX_COMMENT = 2000;

/** Một dòng trên trang quản lý bình luận. */
export type CommentRow = {
  id: string;
  content: string;
  status: ModerationStatus;
  hidden: boolean;
  userName: string;
  postTitle: string;
  postSlug: string;
  /** ISO */
  createdAt: string;
};

/** Bình luận đã duyệt, như hiện dưới bài viết. */
export type PublicComment = {
  id: string;
  author: string;
  image: string | null;
  content: string;
  /** ISO */
  createdAt: string;
};
