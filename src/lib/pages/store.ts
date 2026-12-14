import { cacheLife, cacheTag } from "next/cache";
import { db, schema } from "@/lib/db";
import { format, localePath, type Locale } from "@/lib/i18n/config";
import { translate, type PageEn } from "@/lib/i18n/content";
import type { PostContentBlock } from "@/lib/posts/types";
import { getSiteContent } from "@/lib/site/store";
import {
  PAGE_DEFAULTS,
  PAGE_DEFAULTS_EN,
  PAGE_SLUGS,
  type ContentPage,
  type ContentPageEdit,
  type PageSlug,
} from "./types";

/** Tag của các trang thông tin; API quản trị xóa tag này sau khi lưu. */
export const PAGES_TAG = "content-pages";

const { contentPage } = schema;

type StoredPage = {
  title: string;
  content: PostContentBlock[];
  visible: boolean;
  en: PageEn | null;
  updatedAt: string;
};

async function readPages(): Promise<Partial<Record<string, StoredPage>>> {
  "use cache";
  cacheTag(PAGES_TAG);
  cacheLife("max");

  const rows = await db.select().from(contentPage);
  return Object.fromEntries(
    rows.map((row) => [
      row.slug,
      {
        title: row.title,
        content: row.content,
        visible: row.visible,
        en: row.en,
        updatedAt: row.updatedAt.toISOString(),
      },
    ]),
  );
}

/** Nội dung mặc định theo ngôn ngữ, đã điền tên thương hiệu và link Liên hệ. */
async function pageDefault(slug: PageSlug, locale: Locale) {
  const { brandName } = await getSiteContent("footer", locale);
  const values = { brand: brandName, contact: localePath(locale, "/contact") };
  const fallback = (locale === "en" ? PAGE_DEFAULTS_EN : PAGE_DEFAULTS)[slug];
  return {
    title: fallback.title,
    content: fallback.content.map((block) =>
      block.type === "text" ? { ...block, html: format(block.html, values) } : block,
    ),
  };
}

/** Trang để xem: bản đã lưu (tiếng Anh đè lên khi đã dịch), chưa lưu thì dùng mặc định. */
export async function getContentPage(slug: PageSlug, locale: Locale): Promise<ContentPage> {
  const stored = (await readPages())[slug];
  if (!stored) return { slug, ...(await pageDefault(slug, locale)), visible: true, updatedAt: null };
  const base = { title: stored.title, content: stored.content };
  return { slug, ...translate(locale, base, stored.en), visible: stored.visible, updatedAt: stored.updatedAt };
}

/** Các trang đang hiện, theo thứ tự ở footer. */
export async function listVisiblePages(locale: Locale) {
  const pages = await Promise.all(PAGE_SLUGS.map((slug) => getContentPage(slug, locale)));
  return pages.filter((page) => page.visible);
}

/** Trang cho form quản trị; bản tiếng Anh chưa dịch điền sẵn nội dung tiếng Anh mặc định khi trang chưa lưu. */
export async function getPageForEdit(slug: PageSlug): Promise<ContentPageEdit> {
  const stored = (await readPages())[slug];
  if (!stored) {
    const [vi, en] = await Promise.all([pageDefault(slug, "vi"), pageDefault(slug, "en")]);
    return { slug, ...vi, visible: true, en, updatedAt: null };
  }
  return {
    slug,
    title: stored.title,
    content: stored.content,
    visible: stored.visible,
    en: { title: stored.en?.title ?? "", content: stored.en?.content ?? [] },
    updatedAt: stored.updatedAt,
  };
}

/** Tình trạng các trang cho danh sách quản trị. */
export async function listPagesForAdmin() {
  const stored = await readPages();
  return PAGE_SLUGS.map((slug) => ({
    slug,
    title: stored[slug]?.title ?? PAGE_DEFAULTS[slug].title,
    visible: stored[slug]?.visible ?? true,
    // Trang chưa lưu dùng bản tiếng Anh mặc định
    translated: stored[slug] ? !!stored[slug].en?.content?.length : true,
    updatedAt: stored[slug]?.updatedAt ?? null,
  }));
}

export async function saveContentPage(
  slug: PageSlug,
  page: { title: string; content: PostContentBlock[]; visible: boolean; en: PageEn | null },
  userId: string,
) {
  const row = { ...page, updatedAt: new Date(), updatedBy: userId };
  await db
    .insert(contentPage)
    .values({ slug, ...row })
    .onConflictDoUpdate({ target: contentPage.slug, set: row });
}
