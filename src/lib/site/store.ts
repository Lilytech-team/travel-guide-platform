import { cacheLife, cacheTag } from "next/cache";
import { db, schema } from "@/lib/db";
import { LOCALES, type Locale } from "@/lib/i18n/config";
import { parseSeoPages, type SeoPage } from "./seo-pages";
import { BLANK_IS_DEFAULT, SITE_DEFAULTS, SITE_DEFAULTS_RU, type SiteContents, type SiteKey, type SiteValues } from "./types";

/** Tag của mọi cấu hình trang; API quản trị xóa tag này sau khi lưu. */
export const SITE_TAG = "site";

const { siteSetting } = schema;

async function readSettings(): Promise<Record<string, Record<string, unknown>>> {
  "use cache";
  cacheTag(SITE_TAG);
  cacheLife("max");

  const rows = await db.select({ key: siteSetting.key, value: siteSetting.value }).from(siteSetting);
  return Object.fromEntries(rows.map((row) => [row.key, row.value]));
}

/** Khóa lưu bản tiếng Anh của một trang cấu hình, vd. "en:home". */
export const siteSettingKey = (key: SiteKey, locale: Locale = "en") => (locale === "en" ? key : `${locale}:${key}`);

/**
 * Nội dung đã lưu của `key` đè lên giá trị mặc định. Trường lưu sai kiểu (vd.
 * sau khi đổi cấu hình) bị bỏ qua để trang luôn có đủ dữ liệu đúng kiểu.
 * Tiếng Anh: chữ đã dịch đè lên bản tiếng Việt; ô chưa dịch dùng chữ tiếng Anh
 * mặc định, không có thì giữ tiếng Việt.
 */
export async function getSiteContent<K extends SiteKey>(key: K, locale: Locale = "en"): Promise<SiteContents[K]> {
  const settings = await readSettings();
  const stored = settings[key] ?? {};
  const defaults: Record<string, unknown> = SITE_DEFAULTS[key];
  const merged = { ...defaults };
  for (const [name, fallback] of Object.entries(defaults)) {
    if (stored[name] === "" && BLANK_IS_DEFAULT.includes(key)) continue;
    if (typeof stored[name] === typeof fallback) merged[name] = stored[name];
  }
  if (locale !== "en") {
    const translated = settings[siteSettingKey(key, locale)] ?? {};
    const englishDefaults: Record<string, string | undefined> = SITE_DEFAULTS_RU[key];
    for (const [name, fallback] of Object.entries(defaults)) {
      const value = translated[name];
      if (typeof fallback !== "string") continue;
      if (typeof value === "string" && value.trim()) merged[name] = value;
      else if (englishDefaults[name]) merged[name] = englishDefaults[name];
    }
  }
  return merged as SiteContents[K];
}

/** Bản tiếng Anh cho form quản trị: ô đã dịch, ô chưa dịch điền sẵn chữ tiếng Anh mặc định. */
export async function getSiteTranslation(key: SiteKey, locale: Exclude<Locale, "en">): Promise<SiteValues> {
  const stored = (await readSettings())[siteSettingKey(key, locale)] ?? {};
  const saved = Object.entries(stored).filter(
    (entry): entry is [string, string] => typeof entry[1] === "string" && entry[1].trim() !== "",
  );
  const defaults = Object.entries(SITE_DEFAULTS_RU[key]).filter((entry): entry is [string, string] => !!entry[1]);
  return Object.fromEntries([...defaults, ...saved]);
}

export async function saveSiteContent(key: SiteKey, value: SiteValues, userId: string, locale: Locale = "en") {
  const row = { value, updatedAt: new Date(), updatedBy: userId };
  await db
    .insert(siteSetting)
    .values({ key: siteSettingKey(key, locale), ...row })
    .onConflictDoUpdate({ target: siteSetting.key, set: row });
}

/** Khóa lưu SEO riêng của từng đường dẫn (một dòng cho cả danh sách). */
const SEO_PAGES_KEY = "seo:pages";

export async function getSeoPages(): Promise<SeoPage[]> {
  return parseSeoPages((await readSettings())[SEO_PAGES_KEY]?.items);
}

export async function saveSeoPages(items: SeoPage[], userId: string) {
  const row = { value: { items }, updatedAt: new Date(), updatedBy: userId };
  await db
    .insert(siteSetting)
    .values({ key: SEO_PAGES_KEY, ...row })
    .onConflictDoUpdate({ target: siteSetting.key, set: row });
}

/** Các ngôn ngữ đang bật của website công khai. */
export async function getEnabledLocales(): Promise<readonly Locale[]> {
  const { russianEnabled } = await getSiteContent("general");
  return russianEnabled ? LOCALES : LOCALES.filter((locale) => locale !== "ru");
}
