/**
 * Phiên âm chữ Kirin (tiếng Serbia) sang chữ Latin, gần với cách viết tên địa danh
 * quen thuộc: "Байкал" → "baikal", "Ольхон" → "olkhon", "Листвянка" → "listvyanka".
 */
const CYRILLIC: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e", ж: "zh", з: "z", и: "i", й: "i",
  к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f",
  х: "kh", ц: "ts", ч: "ch", ш: "sh", щ: "shch", ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya",
  і: "i", ї: "yi", є: "ye", ґ: "g",
};

/**
 * Đổi chuỗi (tiếng Anh, tiếng Serbia hoặc tiếng Việt) thành slug ASCII cho URL.
 * Chữ Kirin được phiên âm trước (trước NFD, để "й", "ё" không bị tách dấu); NFD
 * tách "ế" thành "e" + dấu, dải ký tự bên dưới bỏ phần dấu; "đ" không có dấu
 * tách rời nên thay bằng tay.
 */
export function toSlug(value: string): string {
  return value
    .toLowerCase()
    .replace(/[а-яёіїєґ]/g, (char) => CYRILLIC[char] ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
