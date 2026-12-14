import { eq } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db, schema } from "@/lib/db";
import { localePath, type Locale } from "@/lib/i18n/config";
import { translate } from "@/lib/i18n/content";
import { listPublishedPosts, POSTS_TAG } from "@/lib/posts/public";

/** Số bài mới nhất đưa cho AI; đủ để trả lời mà không làm prompt quá dài. */
const MAX_POSTS = 200;

/** Bỏ khoảng trắng thừa và cắt ngắn tóm tắt. */
const clean = (text: string, max = 300) => text.replace(/\s+/g, " ").trim().slice(0, max);

/** Tóm tắt của mọi bài đã xuất bản theo ngôn ngữ, khoá theo slug. */
async function excerpts(locale: Locale): Promise<Map<string, string>> {
  const { post } = schema;
  const rows = await db
    .select({ slug: post.slug, excerpt: post.excerpt, en: post.en })
    .from(post)
    .where(eq(post.status, "published"));
  return new Map(rows.map((row) => [row.slug, translate(locale, { excerpt: row.excerpt }, row.en).excerpt]));
}

/**
 * Danh sách bài viết đã xuất bản (mới nhất trước) để AI gợi ý bài đọc thêm khi
 * tư vấn chuyến đi: tiêu đề, đường dẫn, chuyên mục, ngày đăng và tóm tắt. Lưu
 * cache tới khi bài viết đổi.
 */
export async function getPostKnowledge(locale: Locale): Promise<string> {
  "use cache";
  cacheTag(POSTS_TAG);
  cacheLife("max");

  const [cards, summaries] = await Promise.all([listPublishedPosts(locale), excerpts(locale)]);
  return cards
    .slice(0, MAX_POSTS)
    .map((card) => {
      const lines = [`## ${card.title} (${localePath(locale, `/bai-viet/${card.slug}`)})`];
      const info = [card.category?.name, card.date].filter(Boolean).join(" · ");
      if (info) lines.push(info);
      const excerpt = clean(summaries.get(card.slug) ?? "");
      if (excerpt) lines.push(excerpt);
      return lines.join("\n");
    })
    .join("\n\n");
}
