import type { PostContentBlock, PostStatus } from "@/lib/db/schema";
import type { CategoryEn, PostEn } from "@/lib/i18n/content";

export type { PostContentBlock, PostStatus };

export const POST_STATUS_LABEL: Record<PostStatus, string> = {
  published: "Đã xuất bản",
  draft: "Bản nháp",
  pending: "Chờ duyệt",
  rejected: "Bị từ chối",
};

/** Màu nhãn trạng thái trong bảng và form bài viết. */
export const POST_STATUS_CLASS: Record<PostStatus, string> = {
  published: "border-[#81c784] bg-[#f4faf5] text-[#2e7d32]",
  draft: "border-black/12 bg-[#f5f5f4] text-black/90",
  pending: "border-[#ffb74d] bg-[#fff8ec] text-[#b45309]",
  rejected: "border-[#e57373] bg-[#fdf3f3] text-[#c62828]",
};

/** Ảnh khi bài chưa có ảnh bìa. */
export const FALLBACK_COVER = "/images/cover-siberia.svg";

/** Địa chỉ trang công khai của bài viết. */
export const postHref = (slug: string) => `/bai-viet/${slug}`;

/** Một dòng trong bảng danh sách bài viết. */
export type PostRow = {
  id: string;
  title: string;
  image: string | null;
  /** Tên chuyên mục, rỗng khi bài chưa có chuyên mục. */
  category: string;
  status: PostStatus;
  /** Đã định dạng sẵn "dd/MM/yyyy HH:mm" theo giờ Việt Nam. */
  updatedAt: string;
};

/** Những gì form tạo/sửa gửi lên và nhận về. */
export type PostInput = {
  title: string;
  /** Rỗng thì lấy theo tiêu đề. */
  slug: string;
  categoryId: string | null;
  status: PostStatus;
  /** yyyy-mm-dd */
  publishedAt: string;
  cover: string | null;
  coverAlt: string;
  coverPrompt: string;
  excerpt: string;
  content: PostContentBlock[];
  authorId: string | null;
  editorId: string | null;
  moderatorId: string | null;
  /** Bản tiếng Anh; phần bỏ trống hiện tiếng Việt trên trang /en. Null khi chưa dịch gì. */
  en: PostEn | null;
};

export type Post = PostInput & {
  id: string;
  /** Lý do từ chối của người duyệt, chỉ có khi bài bị từ chối. */
  reviewNote: string;
};

export const MAX_REVIEW_NOTE = 1000;

export type PostCategory = {
  id: string;
  slug: string;
  name: string;
  /** Tên tiếng Anh, rỗng khi chưa dịch. */
  nameEn: string;
  description: string;
  descriptionEn: string;
  /** Số bài thuộc chuyên mục, kể cả bản nháp. */
  postCount: number;
};

/** Đoạn giới thiệu chuyên mục: đủ dài cho trang đích, meta description lấy ~160 ký tự đầu. */
export const MAX_CATEGORY_DESCRIPTION = 1000;

export type PostCategoryInput = { name: string; slug: string; description: string; en: CategoryEn | null };

/** Modal chuyên mục gửi lên. */
export type PostCategoryForm = {
  name: string;
  slug: string;
  nameEn: string;
  description: string;
  descriptionEn: string;
};

/** Lựa chọn trong ô Chuyên mục, Tác giả… */
export type PostOption = { value: string; label: string };
