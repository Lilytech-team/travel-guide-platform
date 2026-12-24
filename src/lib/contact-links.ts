/*
 * Link chat WhatsApp / Telegram từ nội dung quản trị nhập: số điện thoại,
 * tên người dùng hoặc link đầy đủ. Mẫu dạng chuỗi để ô cấu hình dùng làm `pattern`.
 */

const PHONE = "\\+?[1-9][0-9 ().-]{6,22}";

/** Số có mã quốc gia, hoặc link wa.me / whatsapp.com. */
export const WHATSAPP_PATTERN = `^(${PHONE}|(https?://)?(wa\\.me|([a-z]+\\.)?whatsapp\\.com)/\\S+)$`;
/** @username, link t.me, hoặc số có mã quốc gia. */
export const TELEGRAM_PATTERN = `^(@?[A-Za-z][A-Za-z0-9_]{3,31}|\\+[1-9][0-9 ().-]{6,22}|(https?://)?(t|telegram)\\.me/\\S+)$`;

export const WHATSAPP_ERROR = "WhatsApp phải là số có mã quốc gia (vd. +7 914 123 45 67) hoặc link https://wa.me/…";
export const TELEGRAM_ERROR = "Telegram phải là @tên_người_dùng, link https://t.me/… hoặc số có mã quốc gia bắt đầu bằng +.";

const digits = (value: string) => value.replace(/\D/g, "");
const isLink = (value: string) => /^(https?:\/\/)?([a-z]+\.)*(wa\.me|whatsapp\.com|t\.me|telegram\.me)\//i.test(value);
const withProtocol = (value: string) => value.replace(/^(https?:\/\/)?/i, "https://");

/** Kèm sẵn lời nhắn; link quản trị tự đặt tham số thì giữ nguyên. */
const withText = (url: string, message: string) =>
  message && !url.includes("?") ? `${url}?text=${encodeURIComponent(message)}` : url;

/** Link mở chat WhatsApp, null khi để trống hoặc không hợp lệ. */
export function whatsappHref(value: string, message = ""): string | null {
  const text = value.trim();
  if (!new RegExp(WHATSAPP_PATTERN, "i").test(text)) return null;
  if (isLink(text)) {
    const url = withProtocol(text);
    // Chỉ link tới một số cụ thể mới nhận lời nhắn (link nhóm, link rút gọn thì không)
    return /^https:\/\/wa\.me\/\d+\/?$/i.test(url) ? withText(url, message) : url;
  }
  let number = digits(text);
  // Số Nga viết kiểu trong nước 8 9xx… → 7 9xx…
  if (!text.startsWith("+") && /^89\d{9}$/.test(number)) number = `7${number.slice(1)}`;
  return number.length >= 7 && number.length <= 15 ? withText(`https://wa.me/${number}`, message) : null;
}

/** Link mở chat Telegram, null khi để trống hoặc không hợp lệ. */
export function telegramHref(value: string, message = ""): string | null {
  const text = value.trim();
  if (!new RegExp(TELEGRAM_PATTERN, "i").test(text)) return null;
  if (isLink(text)) {
    const url = withProtocol(text);
    return /^https:\/\/(t|telegram)\.me\/[a-z]\w{3,31}\/?$/i.test(url) ? withText(url, message) : url;
  }
  if (text.startsWith("+")) return withText(`https://t.me/+${digits(text)}`, message);
  return withText(`https://t.me/${text.replace(/^@/, "")}`, message);
}
