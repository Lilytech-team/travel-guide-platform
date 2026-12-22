import { and, asc, eq } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db, schema } from "@/lib/db";
import type { Locale } from "@/lib/i18n/config";
import { translate } from "@/lib/i18n/content";
import { splitList, type PublicGuide } from "./types";

/** Tag của dữ liệu hướng dẫn viên ngoài site; API quản trị xóa tag này sau khi lưu. */
export const GUIDES_TAG = "guides";

const { tourGuide } = schema;

type GuideRow = typeof tourGuide.$inferSelect;

function toPublic(row: GuideRow, locale: Locale): PublicGuide {
  const text = translate(
    locale,
    { title: row.title, languages: row.languages, regions: row.regions, summary: row.summary, bio: row.bio },
    row.ru,
  );
  return {
    slug: row.slug,
    name: row.name,
    photo: row.photo,
    gallery: row.gallery ?? [],
    title: text.title,
    languages: splitList(text.languages),
    regions: splitList(text.regions),
    experienceYears: row.experienceYears,
    whatsapp: row.whatsapp,
    telegram: row.telegram,
    summary: text.summary,
    bio: text.bio
      .split(/\n\s*\n/)
      .map((paragraph) => paragraph.trim())
      .filter(Boolean),
    updated: row.updatedAt.toISOString(),
  };
}

/** Hướng dẫn viên đang hiện trên website, theo thứ tự trong trang quản trị. */
export async function listPublicGuides(locale: Locale = "en"): Promise<PublicGuide[]> {
  "use cache";
  cacheTag(GUIDES_TAG);
  cacheLife("max");

  const rows = await db
    .select()
    .from(tourGuide)
    .where(eq(tourGuide.visible, true))
    .orderBy(asc(tourGuide.position), asc(tourGuide.createdAt));
  return rows.map((row) => toPublic(row, locale));
}

/** Hồ sơ theo slug, null khi không có hoặc đang ẩn. */
export async function getPublicGuide(slug: string, locale: Locale = "en"): Promise<PublicGuide | null> {
  "use cache";
  cacheTag(GUIDES_TAG);
  cacheLife("max");

  const [row] = await db
    .select()
    .from(tourGuide)
    .where(and(eq(tourGuide.slug, slug), eq(tourGuide.visible, true)));
  return row ? toPublic(row, locale) : null;
}
