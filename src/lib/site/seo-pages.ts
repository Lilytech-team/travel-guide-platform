/*
 * SEO riêng cho từng đường dẫn (tiêu đề, mô tả, ảnh chia sẻ, noindex), đè lên giá
 * trị trang tự tạo. Dùng chung cho form quản trị, API và metadata của trang.
 */

export type SeoPage = {
  /** Đường dẫn như trên trình duyệt, kể cả tiền tố ngôn ngữ, vd. "/blog" hoặc "/ru/blog". */
  path: string;
  title: string;
  description: string;
  image: string;
  noindex: boolean;
};

export const MAX_SEO_PAGES = 500;
export const SEO_TITLE_MAX = 120;
export const SEO_DESCRIPTION_MAX = 320;

/** "/blog/", "https://site.com/blog?x=1" → "/blog"; chuỗi rỗng khi không phải đường dẫn. */
export function normalizeSeoPath(input: string): string {
  const text = input.trim();
  if (!text) return "";
  try {
    const url = new URL(text, "http://localhost");
    if (!/^https?:/.test(url.protocol)) return "";
    if (!text.startsWith("/") && !/^https?:\/\//.test(text)) return "";
    return decodeURI(url.pathname).replace(/\/+$/, "") || "/";
  } catch {
    return "";
  }
}

/** Lọc dữ liệu đã lưu hoặc gửi lên thành danh sách đúng kiểu; mục sai đường dẫn bị bỏ. */
export function parseSeoPages(items: unknown): SeoPage[] {
  if (!Array.isArray(items)) return [];
  const str = (value: unknown) => (typeof value === "string" ? value.trim() : "");
  return items.flatMap((item: Record<string, unknown> | null) => {
    const path = normalizeSeoPath(str(item?.path));
    if (!path) return [];
    return [
      {
        path,
        title: str(item?.title),
        description: str(item?.description),
        image: str(item?.image),
        noindex: item?.noindex === true,
      },
    ];
  });
}

/** Lỗi đầu tiên của danh sách (câu tiếng Việt, là khoá dịch của trang quản trị), hoặc null. */
export function seoPagesError(items: SeoPage[]): string | null {
  if (items.length > MAX_SEO_PAGES) return "Danh sách quá dài.";
  if (new Set(items.map((item) => item.path)).size !== items.length) return "Mỗi đường dẫn chỉ được khai báo một lần.";
  for (const item of items) {
    if (item.title.length > SEO_TITLE_MAX) return "Tiêu đề SEO quá dài.";
    if (item.description.length > SEO_DESCRIPTION_MAX) return "Mô tả SEO quá dài.";
    if (item.image && !/^(\/(?!\/)|https?:\/\/)/.test(item.image)) return "Ảnh chia sẻ không hợp lệ.";
  }
  return null;
}
