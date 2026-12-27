/*
 * Cột của file Excel bài viết, dùng chung cho file mẫu, nhập và xuất. File xuất
 * có cùng tiêu đề cột với file mẫu nên có thể sửa rồi nhập lại thành bài mới.
 */

import { ADMIN_EN } from "@/lib/admin/i18n/en";
import { ADMIN_SR } from "@/lib/admin/i18n/sr";
import type { PostContentBlock } from "./types";

export type PostSheetKey =
  | "title"
  | "slug"
  | "category"
  | "status"
  | "publishedAt"
  | "author"
  | "excerpt"
  | "content"
  | "cover"
  | "coverAlt"
  | "titleSr"
  | "excerptSr"
  | "contentSr";

type PostSheetColumn = {
  key: PostSheetKey;
  /** Khoá dịch của tên cột; file dùng bản dịch theo ngôn ngữ quản trị, khi nhập nhận mọi ngôn ngữ. */
  header: string;
  /** Các tên cột khác vẫn được nhận khi nhập (so sánh không dấu, không phân biệt hoa thường). */
  aliases: string[];
  width: number;
  /** Ghi chú trong sheet hướng dẫn của file mẫu. */
  note: string;
};

export const POST_SHEET_COLUMNS: PostSheetColumn[] = [
  { key: "title", header: "Tiêu đề", aliases: ["title", "title en", "ten bai viet"], width: 40, note: "Bắt buộc. Tối đa 300 ký tự." },
  {
    key: "slug",
    header: "Slug",
    aliases: ["duong dan", "url"],
    width: 30,
    note: "Không bắt buộc. Bỏ trống thì tạo theo tiêu đề; trùng thì tự thêm số.",
  },
  {
    key: "category",
    header: "Chuyên mục của bài",
    aliases: ["chuyen muc", "categories", "danh muc"],
    width: 20,
    note: "Tên hoặc slug của chuyên mục đã có. Không khớp thì bài không có chuyên mục.",
  },
  {
    key: "status",
    header: "Trạng thái",
    aliases: ["status"],
    width: 16,
    note: "Bản nháp (mặc định), Chờ duyệt hoặc Đã xuất bản.",
  },
  {
    key: "publishedAt",
    header: "Ngày đăng",
    aliases: ["ngay", "date", "published at"],
    width: 14,
    note: "yyyy-mm-dd hoặc dd/mm/yyyy. Bỏ trống thì lấy ngày nhập.",
  },
  {
    key: "author",
    header: "Tác giả",
    aliases: ["author", "nguoi viet"],
    width: 20,
    note: "Tên tài khoản quản trị. Bỏ trống thì hiện tên thương hiệu.",
  },
  { key: "excerpt", header: "Mô tả ngắn", aliases: ["excerpt en", "tom tat", "mo ta"], width: 40, note: "Tối đa 1000 ký tự." },
  {
    key: "content",
    header: "Nội dung",
    aliases: ["content en", "than bai", "noi dung bai viet"],
    width: 60,
    note: "Văn bản thường (mỗi dòng trống tách một đoạn) hoặc HTML: p, h2, h3, ul, ol, li, strong, em, a, img.",
  },
  {
    key: "cover",
    header: "Ảnh bìa",
    aliases: ["cover", "anh dai dien", "thumbnail"],
    width: 30,
    note: "Đường dẫn ảnh đã tải lên trang quản trị (/uploads/…). Ảnh từ trang khác bị bỏ qua.",
  },
  { key: "coverAlt", header: "Mô tả ảnh bìa", aliases: ["cover alt", "alt"], width: 30, note: "Văn bản thay thế của ảnh bìa." },
  {
    key: "titleSr",
    header: "Tiêu đề (SR)",
    aliases: ["tieu de tieng serbia"],
    width: 40,
    note: "Bản tiếng Anh, không bắt buộc.",
  },
  {
    key: "excerptSr",
    header: "Mô tả ngắn (SR)",
    aliases: ["mo ta ngan tieng serbia"],
    width: 40,
    note: "Bản tiếng Anh, không bắt buộc.",
  },
  {
    key: "contentSr",
    header: "Nội dung (SR)",
    aliases: ["noi dung tieng serbia"],
    width: 60,
    note: "Bản tiếng Anh, cùng định dạng với cột Nội dung.",
  },
];

/** Cột chỉ có trong file xuất; khi nhập lại sẽ bị bỏ qua. */
export const POST_EXPORT_EXTRA = [
  { header: "Đường dẫn công khai", width: 50 },
  { header: "Ngày cập nhật", width: 18 },
  { header: "ID", width: 38 },
] as const;

/** Excel không mở được ô dài hơn 32.767 ký tự. */
export const MAX_CELL = 32_767;

/** Tối đa số bài mỗi lần nhập. */
export const MAX_IMPORT_ROWS = 200;

const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/gi, "d")
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .trim()
    .toLowerCase();

const HEADER_LOOKUP = new Map<string, PostSheetKey>(
  POST_SHEET_COLUMNS.flatMap((column) =>
    [column.header, ADMIN_EN[column.header], ADMIN_SR[column.header], ...column.aliases].filter(Boolean).map((name) => [normalize(name), column.key] as const),
  ),
);

/** Cột tương ứng với một tiêu đề cột trong file, không nhận ra thì undefined. */
export const matchPostSheetHeader = (header: string) => HEADER_LOOKUP.get(normalize(header));

/** Một dòng đọc từ file: giá trị chữ theo từng cột, kèm số dòng trong Excel để báo lỗi. */
export type PostSheetRow = { line: number } & Partial<Record<PostSheetKey, string>>;

/** Kết quả kiểm tra một dòng trên máy chủ. */
export type PostImportPreview = {
  line: number;
  title: string;
  slug: string;
  category: string;
  status: "draft" | "pending" | "published";
  publishedAt: string;
  author: string;
  excerpt: string;
  cover: string | null;
  content: PostContentBlock[];
  hasSr: boolean;
  /** Lỗi chặn việc tạo bài */
  errors: string[];
  /** Điểm đã được tự sửa, vẫn tạo được */
  warnings: string[];
};

export type PostImportCreated = { line: number; id: string; title: string; slug: string };

/** Một dòng của file xuất. */
export type PostExportRow = Record<PostSheetKey, string> & { link: string; updatedAt: string; id: string };
