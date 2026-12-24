import { and, asc, desc, eq } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { cacheLife, cacheTag } from "next/cache";
import { db, schema } from "@/lib/db";
import type { Locale } from "@/lib/i18n/config";
import { translate, type PostRu } from "@/lib/i18n/content";
import { getSiteContent } from "@/lib/site/store";
import { withHeadingIds, type PublicPostHeading } from "./headings";
import { htmlToPlainText } from "./html";
import { FALLBACK_COVER, type PostContentBlock } from "./types";

/** Tag của mọi dữ liệu bài viết hiển thị ngoài site; API quản trị xóa tag này sau khi lưu. */
export const POSTS_TAG = "posts";

export { FALLBACK_COVER };

export type PublicPostCategory = { slug: string; name: string };

/** Chuyên mục kèm đoạn giới thiệu và số bài, cho trang /category/<slug> và trang chủ. */
export type PublicCategoryDetail = PublicPostCategory & { description: string; postCount: number; image: string };

/** Thẻ bài viết trong trang danh sách. */
export type PublicPostCard = {
  slug: string;
  title: string;
  image: string;
  /** Rỗng khi bài chưa có chuyên mục. */
  category: PublicPostCategory | null;
  /** yyyy-mm-dd */
  date: string;
  /** Lần sửa gần nhất (ISO), cho sitemap và dateModified. */
  updated: string;
  /**
   * Đã có bản tiếng Anh (tiêu đề và thân bài). Chưa có thì trang /en chỉ hiện
   * lại bản tiếng Việt nên không cho index và không đưa vào sitemap tiếng Anh.
   */
  translated: boolean;
  author: string;
  views: number;
  /** Đoạn tóm tắt, hiện trên thẻ bài kiểu tạp chí. */
  excerpt: string;
};

export type { PublicPostHeading };

export type PublicPost = PublicPostCard & {
  excerpt: string;
  coverAlt: string;
  reviewer: string;
  /** `<h2>` trong thân bài đã có `id`, dùng cho mục lục. */
  content: PostContentBlock[];
  headings: PublicPostHeading[];
};

const { post, postCategory, user } = schema;

/**
 * Tên hiện khi bài chưa chọn tác giả: "Tên thương hiệu" trong "Thương hiệu và footer".
 * Cache của trang cấu hình lồng bên trong nên đổi tên thương hiệu là bài viết cập nhật theo.
 */
/** Ảnh dùng cho bài chưa có ảnh bìa, chọn ở "Cấu hình chung". */
async function fallbackCover() {
  return (await getSiteContent("general")).defaultCover || FALLBACK_COVER;
}

async function siteAuthor(locale: Locale) {
  const { brandName } = await getSiteContent("footer", locale);
  return brandName;
}

const published = eq(post.status, "published");

const hasEnglish = (ru: PostRu | null) => Boolean(ru?.title?.trim() && ru.content?.length);

/** Các chuyên mục có ít nhất một bài đã xuất bản, theo thứ tự trong trang quản trị. */
export async function listPublicPostCategories(locale: Locale = "en"): Promise<PublicPostCategory[]> {
  "use cache";
  cacheTag(POSTS_TAG);
  cacheLife("max");

  return db
    .selectDistinct({
      slug: postCategory.slug,
      name: postCategory.name,
      ru: postCategory.ru,
      position: postCategory.position,
    })
    .from(postCategory)
    .innerJoin(post, and(eq(post.categoryId, postCategory.id), published))
    .orderBy(asc(postCategory.position), asc(postCategory.name))
    .then((rows) => rows.map(({ slug, name, ru }) => ({ slug, name: translate(locale, { name }, ru).name })));
}

function category(locale: Locale, slug: string | null, name: string | null, ru: { name?: string } | null) {
  return slug && name ? { slug, name: translate(locale, { name }, ru).name } : null;
}

/**
 * Chuyên mục có bài đã xuất bản, kèm giới thiệu, số bài và ảnh bìa của bài mới
 * nhất (làm ảnh thẻ "Điểm đến" ở trang chủ).
 */
export async function listPublicCategoryDetails(locale: Locale = "en"): Promise<PublicCategoryDetail[]> {
  "use cache";
  cacheTag(POSTS_TAG);
  cacheLife("max");

  const [categories, posts] = await Promise.all([
    db
      .select({
        slug: postCategory.slug,
        name: postCategory.name,
        description: postCategory.description,
        image: postCategory.image,
        ru: postCategory.ru,
      })
      .from(postCategory)
      .orderBy(asc(postCategory.position), asc(postCategory.name)),
    listPublishedPosts(locale),
  ]);
  const noCover = await fallbackCover();
  return categories.flatMap((row) => {
    const inCategory = posts.filter((p) => p.category?.slug === row.slug);
    if (inCategory.length === 0) return [];
    // Bản tiếng Anh chưa dịch giới thiệu thì để trống, không hiện tiếng Việt trên trang /en
    const text = translate(locale, { name: row.name, description: row.description }, row.ru);
    const description = locale === "en" || row.ru?.description ? text.description : "";
    // Ảnh chọn trong trang quản trị đứng trước, không có thì lấy ảnh bìa bài mới nhất
    const cover = row.image || (inCategory.find((p) => p.image !== noCover)?.image ?? noCover);
    return [{ slug: row.slug, name: text.name, description, postCount: inCategory.length, image: cover }];
  });
}

/** Mọi bài đã xuất bản, mới đăng trước. */
export async function listPublishedPosts(locale: Locale = "en"): Promise<PublicPostCard[]> {
  "use cache";
  cacheTag(POSTS_TAG);
  cacheLife("max");

  const rows = await db
    .select({
      slug: post.slug,
      title: post.title,
      excerpt: post.excerpt,
      ru: post.ru,
      cover: post.cover,
      categorySlug: postCategory.slug,
      categoryName: postCategory.name,
      categoryRu: postCategory.ru,
      date: post.publishedAt,
      updatedAt: post.updatedAt,
      author: user.name,
      views: post.views,
    })
    .from(post)
    .leftJoin(postCategory, eq(postCategory.id, post.categoryId))
    .leftJoin(user, eq(user.id, post.authorId))
    .where(published)
    .orderBy(desc(post.publishedAt), desc(post.createdAt));
  const [fallbackAuthor, noCover] = await Promise.all([siteAuthor(locale), fallbackCover()]);

  return rows.map((row) => ({
    slug: row.slug,
    ...translate(locale, { title: row.title, excerpt: row.excerpt }, row.ru),
    image: row.cover || noCover,
    category: category(locale, row.categorySlug, row.categoryName, row.categoryRu),
    date: row.date,
    updated: row.updatedAt.toISOString(),
    translated: hasEnglish(row.ru),
    author: row.author ?? fallbackAuthor,
    views: row.views,
  }));
}

/** Bài đã xuất bản theo slug, hoặc null khi không có hay còn là bản nháp. */
export async function getPublishedPost(slug: string, locale: Locale = "en"): Promise<PublicPost | null> {
  "use cache";
  cacheTag(POSTS_TAG);
  cacheLife("max");

  const reviewer = alias(user, "reviewer");
  const [row] = await db
    .select({
      post,
      categorySlug: postCategory.slug,
      categoryName: postCategory.name,
      categoryRu: postCategory.ru,
      author: user.name,
      reviewer: reviewer.name,
    })
    .from(post)
    .leftJoin(postCategory, eq(postCategory.id, post.categoryId))
    .leftJoin(user, eq(user.id, post.authorId))
    .leftJoin(reviewer, eq(reviewer.id, post.editorId))
    .where(and(eq(post.slug, slug), published));
  if (!row) return null;

  // Tiếng Anh: trường đã dịch đè lên bản tiếng Việt; chưa dịch thân bài thì hiện thân bài tiếng Việt
  const text = translate(locale, row.post, row.post.ru);
  const { blocks, headings } = withHeadingIds(text.content);
  const firstText = text.content.find((block) => block.type === "text");
  // Đã dịch thân bài nhưng chưa dịch tóm tắt thì không lấy tóm tắt tiếng Việt
  const excerpt = text.content === row.post.content || text.excerpt !== row.post.excerpt ? text.excerpt : "";
  return {
    slug: row.post.slug,
    title: text.title,
    image: row.post.cover || (await fallbackCover()),
    coverAlt: text.coverAlt || text.title,
    category: category(locale, row.categorySlug, row.categoryName, row.categoryRu),
    date: row.post.publishedAt,
    updated: row.post.updatedAt.toISOString(),
    translated: hasEnglish(row.post.ru),
    author: row.author ?? (await siteAuthor(locale)),
    reviewer: row.reviewer ?? "",
    views: row.post.views,
    // Bỏ trống tóm tắt thì lấy những dòng đầu của bài
    excerpt: excerpt || htmlToPlainText(firstText?.html ?? "").slice(0, 200),
    content: blocks,
    headings,
  };
}
