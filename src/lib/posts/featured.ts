import { and, desc, eq, inArray } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db, schema } from "@/lib/db";
import type { Locale } from "@/lib/i18n/config";
import { translate } from "@/lib/i18n/content";
import { getSiteContent } from "@/lib/site/store";
import { POSTS_TAG } from "./public";
import { FALLBACK_COVER, postHref, type PostStatus } from "./types";

/**
 * "Bài viết nổi bật" ở trang chủ và trang danh sách bài viết. Quản trị chọn và sắp
 * thứ tự bài ở `/admin/featured-posts`; danh sách id lưu trong bảng `site_setting`.
 */
const SETTING_KEY = "featured-posts";

/** Số bài tối đa được chọn. */
export const MAX_FEATURED_POSTS = 10;
/** Chưa chọn bài nào thì hiện chừng này bài mới đăng nhất. */
const AUTO_COUNT = 5;

export type FeaturedPostCard = { key: string; title: string; author: string; image: string; href: string };

/** Một bài trong trang quản trị (cả ô chọn lẫn danh sách đã chọn). */
export type FeaturedPostOption = {
  id: string;
  title: string;
  image: string | null;
  status: PostStatus;
  /** yyyy-mm-dd */
  publishedAt: string;
};

const { post, siteSetting, user } = schema;

function readIds(value: unknown): string[] {
  const ids = (value as { postIds?: unknown } | null)?.postIds;
  return Array.isArray(ids) ? ids.filter((id): id is string => typeof id === "string") : [];
}

/** Id các bài đã chọn, theo thứ tự hiển thị (đọc thẳng database cho trang quản trị). */
export async function getFeaturedPostIds(): Promise<string[]> {
  const [row] = await db
    .select({ value: siteSetting.value })
    .from(siteSetting)
    .where(eq(siteSetting.key, SETTING_KEY));
  return readIds(row?.value);
}

export async function saveFeaturedPostIds(postIds: string[], userId: string) {
  const row = { value: { postIds }, updatedAt: new Date(), updatedBy: userId };
  await db
    .insert(siteSetting)
    .values({ key: SETTING_KEY, ...row })
    .onConflictDoUpdate({ target: siteSetting.key, set: row });
}

/** Mọi bài chưa bị từ chối, mới đăng trước — để chọn trong trang quản trị. */
export async function listFeaturedPostOptions(): Promise<FeaturedPostOption[]> {
  return db
    .select({ id: post.id, title: post.title, image: post.cover, status: post.status, publishedAt: post.publishedAt })
    .from(post)
    .where(inArray(post.status, ["published", "pending", "draft"]))
    .orderBy(desc(post.publishedAt), desc(post.createdAt));
}

/**
 * Bài hiện ngoài site: bài đã chọn (chỉ bài đã xuất bản, đúng thứ tự đã sắp).
 * Chưa chọn bài nào thì lấy các bài mới đăng nhất; chưa có bài nào thì trả rỗng (khung bị ẩn).
 */
export async function listFeaturedPosts(locale: Locale = "en"): Promise<FeaturedPostCard[]> {
  "use cache";
  cacheTag(POSTS_TAG);
  cacheLife("max");

  const ids = await getFeaturedPostIds();
  const published = eq(post.status, "published");
  const query = db
    .select({ id: post.id, slug: post.slug, title: post.title, ru: post.ru, cover: post.cover, author: user.name })
    .from(post)
    .leftJoin(user, eq(user.id, post.authorId));
  const selected = ids.length
    ? (await query.where(and(published, inArray(post.id, ids)))).sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id))
    : [];
  // Bài đã chọn đều bị gỡ/xóa thì cũng quay về bài mới nhất, không để khung trống
  const rows = selected.length
    ? selected
    : await query.where(published).orderBy(desc(post.publishedAt), desc(post.createdAt)).limit(AUTO_COUNT);

  if (!rows.length) return [];

  const [{ brandName }, { defaultCover }] = await Promise.all([
    getSiteContent("footer", locale),
    getSiteContent("general"),
  ]);
  return rows.map((row) => ({
    key: row.id,
    title: translate(locale, { title: row.title }, row.ru).title,
    author: row.author ?? brandName,
    image: row.cover || defaultCover || FALLBACK_COVER,
    href: postHref(row.slug),
  }));
}
