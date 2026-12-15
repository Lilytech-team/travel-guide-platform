import type { PostContentBlock, PostStatus } from "@/lib/db/schema";
import type { CategoryRu, PostRu } from "@/lib/i18n/content";

export type { PostContentBlock, PostStatus };

export const POST_STATUS_LABEL: Record<PostStatus, string> = {
  published: "Đã xuất bản",
  draft: "Bản nháp",
  pending: "Chờ duyệt",
  rejected: "Bị từ chối",
};

/** Màu nhãn trạng thái trong bảng và form bài viết. */
export const POST_STATUS_CLASS: Record<PostStatus, string> = {
  // Tông màu nhãn kiểu Shopify Polaris
  published: "border-transparent bg-[#cdfee1] text-[#0c5132]",
  draft: "border-transparent bg-[#e3e3e3] text-[#616161]",
  pending: "border-transparent bg-[#ffeb78] text-[#4f4700]",
  rejected: "border-transparent bg-[#fedad9] text-[#8e0b21]",
};

/** Ảnh khi bài chưa có ảnh bìa. */
export const FALLBACK_COVER = "/images/cover-siberia.svg";

/** Địa chỉ trang công khai của bài viết. */
export const postHref = (slug: string) => `/blog/${slug}`;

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
  ru: PostRu | null;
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
  nameRu: string;
  description: string;
  descriptionRu: string;
  /** Ảnh thẻ điểm đến ở trang chủ, rỗng khi dùng ảnh bài viết. */
  image: string;
  /** Số bài thuộc chuyên mục, kể cả bản nháp. */
  postCount: number;
};

/** Đoạn giới thiệu chuyên mục: đủ dài cho trang đích, meta description lấy ~160 ký tự đầu. */
export const MAX_CATEGORY_DESCRIPTION = 1000;

export type PostCategoryInput = { name: string; slug: string; description: string; image: string; ru: CategoryRu | null };

/** Modal chuyên mục gửi lên. */
export type PostCategoryForm = {
  name: string;
  slug: string;
  nameRu: string;
  description: string;
  descriptionRu: string;
  image: string;
};

/** Lựa chọn trong ô Chuyên mục, Tác giả… */
export type PostOption = { value: string; label: string };
