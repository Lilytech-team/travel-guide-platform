import { eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { INTERNAL_LINK_DEFAULTS, SETTING_LIMITS, type InternalLinkSettings } from "./types";

/** Lưu chung bảng `site_setting` nhưng không thuộc các trang cấu hình website. */
const KEY = "internal_link";

const clamp = (value: number, [min, max]: readonly [number, number]) => Math.min(max, Math.max(min, value));

/** Giá trị gửi lên (hoặc đã lưu) đã kiểm tra kiểu; thiếu hoặc sai kiểu thì dùng mặc định. */
export function normalizeSettings(raw: unknown): InternalLinkSettings {
  const input = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const bool = (key: "autoAfterAi" | "homepage" | "self") =>
    typeof input[key] === "boolean" ? (input[key] as boolean) : INTERNAL_LINK_DEFAULTS[key];
  const num = (key: keyof typeof SETTING_LIMITS, integer = true) => {
    const value = Number(input[key]);
    if (input[key] === "" || input[key] == null || !Number.isFinite(value)) return INTERNAL_LINK_DEFAULTS[key];
    const clamped = clamp(value, SETTING_LIMITS[key]);
    return integer ? Math.round(clamped) : Math.round(clamped * 100) / 100;
  };
  return {
    autoAfterAi: bool("autoAfterAi"),
    homepage: bool("homepage"),
    self: bool("self"),
    related: num("related"),
    reverse: num("reverse"),
    maxIncoming: num("maxIncoming"),
    minScore: num("minScore", false),
  };
}

/** Đọc thẳng database (không cache): chỉ trang quản trị và hàng đợi AI dùng. */
export async function getInternalLinkSettings(): Promise<InternalLinkSettings> {
  const [row] = await db
    .select({ value: schema.siteSetting.value })
    .from(schema.siteSetting)
    .where(eq(schema.siteSetting.key, KEY));
  return normalizeSettings(row?.value);
}

export async function saveInternalLinkSettings(value: InternalLinkSettings, userId: string) {
  const row = { value, updatedAt: new Date(), updatedBy: userId };
  await db
    .insert(schema.siteSetting)
    .values({ key: KEY, ...row })
    .onConflictDoUpdate({ target: schema.siteSetting.key, set: row });
}
