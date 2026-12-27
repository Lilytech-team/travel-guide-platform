/**
 * Kiểu dữ liệu bài demo song ngữ Anh – Serbia. Mỗi phần (part-1..4) một nhóm bài.
 * `photoKey` là slug cũ (tiếng Việt) dùng để tra ảnh trong scripts/demo-photos.ts.
 */

export type DemoCategory = "lake-baikal" | "irkutsk" | "altai" | "trans-siberian-railway" | "travel-tips" | "itineraries";
export type DemoSection = { heading: string; paragraphs: string[]; bullets?: string[] };
export type DemoLocaleContent = { title: string; excerpt: string; coverAlt: string; sections: DemoSection[] };
export type DemoPost = {
  /** Slug tiếng Anh, chữ thường, nối bằng gạch ngang. */
  slug: string;
  photoKey: string;
  category: DemoCategory;
  daysAgo: number;
  status: "published" | "draft" | "pending";
  views: number;
  en: DemoLocaleContent;
  sr: DemoLocaleContent;
};

export function sec(heading: string, paragraphs: string[], bullets?: string[]): DemoSection {
  return bullets ? { heading, paragraphs, bullets } : { heading, paragraphs };
}
