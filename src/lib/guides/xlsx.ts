/*
 * Cột của file Excel hướng dẫn viên, dùng chung cho file mẫu, nhập và xuất.
 * File xuất có cùng cột với file mẫu: sửa rồi nhập lại thì cập nhật đúng hồ sơ
 * (khớp theo cột Đường dẫn).
 */

import { adminTranslator, type AdminT } from "@/lib/admin/i18n";

export type GuideSheetKey =
  | "name"
  | "slug"
  | "title"
  | "languages"
  | "regions"
  | "experienceYears"
  | "summary"
  | "bio"
  | "titleRu"
  | "languagesRu"
  | "regionsRu"
  | "summaryRu"
  | "bioRu"
  | "whatsapp"
  | "telegram"
  | "photo"
  | "gallery"
  | "visible";

type GuideSheetColumn = {
  key: GuideSheetKey;
  /** Khoá dịch của tên cột (tiếng Việt); file dùng bản dịch theo ngôn ngữ quản trị. */
  label: string;
  /** Cột bản tiếng Nga: tên cột thêm " (RU)". */
  ru?: boolean;
  /** Tên cột khác vẫn được nhận khi nhập. */
  aliases?: string[];
  width: number;
  /** Khoá dịch của ghi chú trong sheet hướng dẫn. */
  note: string;
};

const RU_NOTE = "Bản tiếng Nga, không bắt buộc. Bỏ trống thì trang tiếng Nga dùng bản tiếng Anh.";

export const GUIDE_SHEET_COLUMNS: GuideSheetColumn[] = [
  { key: "name", label: "Họ và tên", aliases: ["name", "ten"], width: 26, note: "Bắt buộc. Tối đa 100 ký tự." },
  {
    key: "slug",
    label: "Đường dẫn",
    aliases: ["slug", "url"],
    width: 24,
    note: "Không bắt buộc. Trùng với hồ sơ đã có thì cập nhật hồ sơ đó; bỏ trống thì tạo hồ sơ mới, đường dẫn lấy theo tên.",
  },
  { key: "title", label: "Chức danh", width: 30, note: "Bản tiếng Anh. Tối đa 120 ký tự." },
  { key: "languages", label: "Ngôn ngữ", width: 26, note: "Bản tiếng Anh, cách nhau bằng dấu phẩy." },
  { key: "regions", label: "Khu vực dẫn tour", width: 30, note: "Bản tiếng Anh, cách nhau bằng dấu phẩy." },
  { key: "experienceYears", label: "Số năm kinh nghiệm", width: 14, note: "Số từ 0 đến 60. Có thể bỏ trống." },
  { key: "summary", label: "Giới thiệu ngắn", width: 40, note: "Bản tiếng Anh, 1–2 câu, tối đa 400 ký tự." },
  {
    key: "bio",
    label: "Giới thiệu chi tiết",
    width: 60,
    note: "Bản tiếng Anh. Các đoạn cách nhau bằng một dòng trống (Alt+Enter hai lần trong ô). Tối đa 6000 ký tự.",
  },
  { key: "titleRu", label: "Chức danh", ru: true, width: 30, note: RU_NOTE },
  { key: "languagesRu", label: "Ngôn ngữ", ru: true, width: 26, note: RU_NOTE },
  { key: "regionsRu", label: "Khu vực dẫn tour", ru: true, width: 30, note: RU_NOTE },
  { key: "summaryRu", label: "Giới thiệu ngắn", ru: true, width: 40, note: RU_NOTE },
  { key: "bioRu", label: "Giới thiệu chi tiết", ru: true, width: 60, note: RU_NOTE },
  {
    key: "whatsapp",
    label: "WhatsApp",
    width: 24,
    note: "Số có mã quốc gia (vd. +7 914 123 45 67) hoặc link https://wa.me/…. Bỏ trống thì hồ sơ mới dùng liên hệ chung, hồ sơ đã có giữ như cũ.",
  },
  {
    key: "telegram",
    label: "Telegram",
    width: 24,
    note: "@tên_người_dùng, link https://t.me/… hoặc số có mã quốc gia. Bỏ trống thì hồ sơ mới dùng liên hệ chung, hồ sơ đã có giữ như cũ.",
  },
  {
    key: "photo",
    label: "Ảnh chân dung",
    aliases: ["photo", "anh"],
    width: 36,
    note: "Đường dẫn ảnh đã tải lên trang quản trị (/uploads/…) hoặc link https. Khi cập nhật hồ sơ, bỏ trống thì giữ ảnh cũ.",
  },
  {
    key: "gallery",
    label: "Album ảnh",
    aliases: ["gallery", "album"],
    width: 40,
    note: "Đường dẫn ảnh, mỗi ảnh một dòng hoặc cách nhau bằng dấu phẩy. Tối đa 30 ảnh. Khi cập nhật hồ sơ, bỏ trống thì giữ album cũ.",
  },
  {
    key: "visible",
    label: "Hiện trên website",
    aliases: ["visible", "hien thi"],
    width: 14,
    note: "Có (mặc định) hoặc Không.",
  },
];

/** Cột chỉ có trong file xuất; khi nhập lại sẽ bị bỏ qua. */
export const GUIDE_EXPORT_EXTRA = { label: "Trang hồ sơ", width: 44 } as const;

/** Tối đa số hồ sơ mỗi lần nhập. */
export const MAX_GUIDE_IMPORT_ROWS = 200;

/** Excel không mở được ô dài hơn 32.767 ký tự. */
export const MAX_CELL = 32_767;

/** Tên cột hiện trong file, theo ngôn ngữ quản trị. */
export const guideColumnHeader = (column: GuideSheetColumn, t: AdminT) =>
  column.ru ? `${t(column.label)} (RU)` : t(column.label);

/** So sánh tên cột: bỏ dấu, bỏ ký hiệu, không phân biệt hoa thường; giữ chữ Nga. */
const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .toLowerCase();

const TRANSLATORS: AdminT[] = [(vi) => vi, adminTranslator("en"), adminTranslator("ru")];

// Nhận tên cột ở cả ba ngôn ngữ, để file tải về khi quản trị đang ở tiếng Anh vẫn nhập được khi đổi sang tiếng Nga
const HEADER_LOOKUP = new Map<string, GuideSheetKey>(
  GUIDE_SHEET_COLUMNS.flatMap((column) => [
    ...TRANSLATORS.map((t) => [normalize(guideColumnHeader(column, t)), column.key] as const),
    ...(column.aliases ?? []).map((alias) => [normalize(alias), column.key] as const),
  ]),
);

/** Cột tương ứng với một tên cột trong file, không nhận ra thì undefined. */
export const matchGuideSheetHeader = (header: string) => HEADER_LOOKUP.get(normalize(header.replace(/\*/g, "")));

/** Một dòng đọc từ file: giá trị chữ theo từng cột, kèm số dòng trong Excel để báo lỗi. */
export type GuideSheetRow = { line: number } & Partial<Record<GuideSheetKey, string>>;

/** Kết quả kiểm tra một dòng trên máy chủ. */
export type GuideImportPreview = {
  line: number;
  name: string;
  slug: string;
  /** Tạo hồ sơ mới hay cập nhật hồ sơ có cùng đường dẫn. */
  action: "create" | "update";
  errors: string[];
  warnings: string[];
};

export type GuideImportResult = { previews: GuideImportPreview[]; created: number; updated: number };

const YES = new Set(["co", "yes", "y", "true", "1", "x", "da", "hien"]);
const NO = new Set(["khong", "no", "n", "false", "0", "net", "an"]);

/** "Có" / "Không" (mọi ngôn ngữ) thành true / false; bỏ trống là true; không hiểu thì null. */
export function readVisible(value: string | undefined): boolean | null {
  const text = normalize(value ?? "");
  if (!text) return true;
  // Chữ Nga: да / нет
  if (text === "да") return true;
  if (text === "нет") return false;
  if (YES.has(text)) return true;
  if (NO.has(text)) return false;
  return null;
}

/** Ô album: đường dẫn cách nhau bằng xuống dòng, dấu phẩy hoặc chấm phẩy. */
export const splitPaths = (value: string | undefined) =>
  (value ?? "")
    .split(/[\n,;]+/)
    .map((item) => item.trim())
    .filter(Boolean);
