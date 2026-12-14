/*
 * Kiểu dữ liệu dùng chung giữa API viết bài bằng AI và form bài viết ở trình
 * duyệt, nên file này không được import gì của máy chủ.
 */

/** Số ảnh minh hoạ tối đa AI vẽ cho một bài trong một lần. */
export const MAX_ILLUSTRATIONS = 5;

/** Một hướng bài AI đề xuất cho từ khoá. */
export type PostIdea = { title: string; slug: string; angle: string };

/** Ảnh minh hoạ AI lên kế hoạch: đặt ở mục `<h2>` nào, vẽ gì, alt và chú thích. */
export type IllustrationPlan = { heading: string; prompt: string; alt: string; caption: string };

/** Số gợi ý internal link tối đa mỗi lần; nhiều hơn đọc như spam. */
export const MAX_LINKS = 5;

/**
 * Một đoạn văn (hoặc mục danh sách) dạng chữ thuần. Chữ đã nằm trong link được
 * thay bằng "…" để cụm đã có link không bao giờ được gợi ý lại.
 */
export type LinkParagraph = { index: number; text: string };

export type LinkSuggestion = {
  paragraph: number;
  /** Đúng nguyên văn cụm từ trong đoạn sẽ thành link. */
  anchor: string;
  slug: string;
  title: string;
  /** Độ giống nhau (cosine) giữa hai bài, 0–1. */
  score: number;
  reason: string;
  /**
   * Đường dẫn của link. Thường bỏ trống và suy ra từ `slug` (bài liên quan);
   * đặt "/" cho link trang chủ (anchor tên thương hiệu) hoặc URL chính bài cho
   * self-link (anchor từ khoá).
   */
  href?: string;
};
