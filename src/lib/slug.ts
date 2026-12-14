/**
 * Đổi chuỗi tiếng Việt thành slug cho URL. NFD tách "ế" thành "e" + dấu, dải
 * ký tự bên dưới bỏ phần dấu; "đ" không có dấu tách rời nên thay bằng tay.
 */
export function toSlug(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
