/** Một lượt trong hội thoại; `at` là ISO time để nhân viên biết khách hỏi lúc nào. */
export type ChatTurn = { role: "user" | "assistant"; content: string; at: string };

export const MAX_CHAT_NAME = 80;
export const MAX_CHAT_MESSAGE = 1000;

/** Bỏ khoảng trắng, dấu chấm, gạch và ngoặc; "+84" đầu số thành "0". */
export function normalizePhone(value: string) {
  const phone = value.replace(/[\s.\-()]/g, "");
  return phone.startsWith("+84") ? `0${phone.slice(3)}` : phone;
}

/** Số trong nước hoặc quốc tế: 8–15 chữ số, có thể có "+" đầu. */
const PHONE_SHAPE = /^\+?\d{8,15}$/;

export const isPhone = (value: string) => PHONE_SHAPE.test(normalizePhone(value));

/** Hội thoại hiện ở trang quản trị. */
export type ChatSession = {
  id: string;
  name: string;
  phone: string;
  messages: ChatTurn[];
  handled: boolean;
  locale: string;
  createdAt: string;
  updatedAt: string;
};
