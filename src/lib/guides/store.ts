import { randomUUID } from "node:crypto";
import { and, asc, desc, eq, ne } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import type { Guide, GuideInput } from "./types";

const { tourGuide } = schema;

/** Mọi hồ sơ cho trang quản trị, theo thứ tự hiển thị. */
export async function listGuidesForAdmin(): Promise<Guide[]> {
  const rows = await db
    .select({
      id: tourGuide.id,
      slug: tourGuide.slug,
      name: tourGuide.name,
      photo: tourGuide.photo,
      gallery: tourGuide.gallery,
      title: tourGuide.title,
      languages: tourGuide.languages,
      regions: tourGuide.regions,
      experienceYears: tourGuide.experienceYears,
      whatsapp: tourGuide.whatsapp,
      telegram: tourGuide.telegram,
      summary: tourGuide.summary,
      bio: tourGuide.bio,
      ru: tourGuide.ru,
      visible: tourGuide.visible,
    })
    .from(tourGuide)
    .orderBy(asc(tourGuide.position), asc(tourGuide.createdAt));
  return rows.map(({ ru, ...row }) => ({
    ...row,
    titleRu: ru?.title ?? "",
    languagesRu: ru?.languages ?? "",
    regionsRu: ru?.regions ?? "",
    summaryRu: ru?.summary ?? "",
    bioRu: ru?.bio ?? "",
  }));
}

/** Hồ sơ hiện có theo đường dẫn, để file Excel biết dòng nào là cập nhật. */
export async function guidesBySlug() {
  const rows = await db
    .select({
      id: tourGuide.id,
      slug: tourGuide.slug,
      photo: tourGuide.photo,
      gallery: tourGuide.gallery,
      whatsapp: tourGuide.whatsapp,
      telegram: tourGuide.telegram,
    })
    .from(tourGuide);
  return new Map(rows.map((row) => [row.slug, row]));
}

export async function guideSlugTaken(slug: string, except?: string) {
  const [row] = await db
    .select({ id: tourGuide.id })
    .from(tourGuide)
    .where(except ? and(eq(tourGuide.slug, slug), ne(tourGuide.id, except)) : eq(tourGuide.slug, slug));
  return !!row;
}

export async function createGuide(input: GuideInput) {
  const id = randomUUID();
  // Hồ sơ mới đứng cuối danh sách
  const [last] = await db.select({ position: tourGuide.position }).from(tourGuide).orderBy(desc(tourGuide.position)).limit(1);
  await db.insert(tourGuide).values({ id, ...input, position: (last?.position ?? -1) + 1 });
  return id;
}

/** False khi hồ sơ không còn. */
export async function updateGuide(id: string, input: GuideInput) {
  const updated = await db
    .update(tourGuide)
    .set({ ...input, updatedAt: new Date() })
    .where(eq(tourGuide.id, id))
    .returning({ id: tourGuide.id });
  return updated.length > 0;
}

/** False khi hồ sơ không còn. */
export async function deleteGuide(id: string) {
  const deleted = await db.delete(tourGuide).where(eq(tourGuide.id, id)).returning({ id: tourGuide.id });
  return deleted.length > 0;
}

/** Đổi thứ tự theo danh sách id gửi lên (id đầu tiên đứng đầu). */
export async function reorderGuides(ids: string[]) {
  await db.transaction(async (tx) => {
    for (const [position, id] of ids.entries()) {
      await tx.update(tourGuide).set({ position }).where(eq(tourGuide.id, id));
    }
  });
}
