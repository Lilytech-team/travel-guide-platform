import { eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { format } from "@/lib/i18n/config";
import { getSiteContent } from "@/lib/site/store";
import { DEFAULT_CHAT_GUIDE, type ChatGuide } from "./guide-types";

const KEY = "chat_guide";
const { siteSetting } = schema;

/** Hướng dẫn đã lưu; ô bỏ trống dùng nội dung mặc định, điền tên thương hiệu đang cấu hình. */
export async function getChatGuide(): Promise<ChatGuide> {
  const [[row], { brandName }] = await Promise.all([
    db.select({ value: siteSetting.value }).from(siteSetting).where(eq(siteSetting.key, KEY)),
    getSiteContent("footer"),
  ]);
  const saved = (row?.value ?? {}) as Partial<ChatGuide>;
  const pick = (name: keyof ChatGuide) => {
    const value = saved[name];
    return typeof value === "string" && value.trim() ? value : format(DEFAULT_CHAT_GUIDE[name], { brand: brandName });
  };
  return { guide: pick("guide"), fallback: pick("fallback") };
}

export async function saveChatGuide(value: ChatGuide, userId: string) {
  const row = { value, updatedAt: new Date(), updatedBy: userId };
  await db
    .insert(siteSetting)
    .values({ key: KEY, ...row })
    .onConflictDoUpdate({ target: siteSetting.key, set: row });
}
