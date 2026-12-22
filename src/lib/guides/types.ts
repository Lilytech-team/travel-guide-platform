import type { GuideRu } from "@/lib/i18n/content";

export const MAX_GUIDE_SUMMARY = 400;
export const MAX_GUIDE_BIO = 6000;
/** Số ảnh tối đa trong album của một hướng dẫn viên. */
export const MAX_GUIDE_GALLERY = 30;

/** Các trường chữ có bản tiếng Anh. */
export const GUIDE_TEXT_FIELDS = ["title", "languages", "regions", "summary", "bio"] as const;

/** Dữ liệu đã kiểm tra, ghi thẳng vào bảng `tour_guide`. */
export type GuideInput = {
  slug: string;
  name: string;
  photo: string;
  /** Ảnh thêm hiện ở trang hồ sơ. */
  gallery: string[];
  title: string;
  languages: string;
  regions: string;
  experienceYears: number | null;
  /** Số / tên người dùng / link chat riêng, đúng như quản trị nhập. */
  whatsapp: string;
  telegram: string;
  summary: string;
  bio: string;
  ru: GuideRu | null;
  visible: boolean;
};

/** Một dòng trong trang quản trị, bản tiếng Anh tách thành từng ô. */
export type GuideForm = Omit<GuideInput, "ru"> & {
  titleRu: string;
  languagesRu: string;
  regionsRu: string;
  summaryRu: string;
  bioRu: string;
};

export type Guide = GuideForm & { id: string };

/** Hồ sơ hiện ngoài website, đã chọn ngôn ngữ. */
export type PublicGuide = {
  slug: string;
  name: string;
  photo: string;
  gallery: string[];
  title: string;
  languages: string[];
  regions: string[];
  experienceYears: number | null;
  /** Số / tên người dùng / link chat riêng, đúng như quản trị nhập. */
  whatsapp: string;
  telegram: string;
  summary: string;
  /** Các đoạn giới thiệu. */
  bio: string[];
  updated: string;
};

/** "Tiếng Việt, Tiếng Nga" → ["Tiếng Việt", "Tiếng Nga"] */
export const splitList = (text: string) =>
  text
    .split(/[,;\n]/)
    .map((item) => item.trim())
    .filter(Boolean);

/** Chữ cái đầu của hai từ cuối, cho ảnh thay thế: "Nguyễn Minh Anh" → "MA". */
export function initials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  return words
    .slice(-2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("");
}
