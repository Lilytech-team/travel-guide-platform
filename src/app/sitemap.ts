import type { MetadataRoute } from "next";
import { LOCALES, localePath, type Locale } from "@/lib/i18n/config";
import { listPublicGuides } from "@/lib/guides/public";
import { listVisiblePages } from "@/lib/pages/store";
import { listPublicCategoryDetails, listPublishedPosts } from "@/lib/posts/public";
import { siteOrigin } from "@/lib/site/seo";
import { getEnabledLocales, getSeoPages, getSiteContent } from "@/lib/site/store";

type Page = Omit<MetadataRoute.Sitemap[number], "url"> & {
  path: string;
  /** Ngôn ngữ có nội dung thật; mặc định mọi ngôn ngữ. Bài chưa dịch chỉ có bản tiếng Việt. */
  locales?: readonly Locale[];
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [seo, posts, categories, infoPages, guides, enabled, seoPages] = await Promise.all([
    getSiteContent("seo"),
    listPublishedPosts(),
    listPublicCategoryDetails(),
    // Trang đã tắt thì không đưa vào sitemap; bật hay tắt giống nhau ở mọi ngôn ngữ
    listVisiblePages("en"),
    listPublicGuides(),
    getEnabledLocales(),
    getSeoPages(),
  ]);
  const origin = siteOrigin(seo);
  // Trang đặt noindex ở "SEO từng trang" không đưa vào sitemap
  const hidden = new Set(seoPages.filter((page) => page.noindex).map((page) => page.path));

  const pages: Page[] = [
    { path: "/", changeFrequency: "daily", priority: 1 },
    { path: "/blog", changeFrequency: "daily", priority: 0.8 },
    { path: "/contact", changeFrequency: "yearly", priority: 0.3 },
    { path: "/guides", changeFrequency: "monthly", priority: 0.6 },
    ...guides.map((guide) => ({
      path: `/guides/${guide.slug}`,
      lastModified: guide.updated,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
    ...infoPages.map((page) => ({
      path: `/${page.slug}`,
      lastModified: page.updatedAt ?? undefined,
      changeFrequency: "yearly" as const,
      priority: 0.3,
    })),
    ...categories.map((category) => {
      // Chuyên mục đổi khi có bài mới hoặc bài trong đó được sửa
      const latest = posts.filter((post) => post.category?.slug === category.slug).map((post) => post.updated).sort().at(-1);
      return { path: `/category/${category.slug}`, lastModified: latest, changeFrequency: "weekly" as const, priority: 0.8 };
    }),
    ...posts.map((post) => ({
      path: `/blog/${post.slug}`,
      lastModified: post.updated,
      locales: post.translated ? LOCALES : (["en"] as const),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];

  // Mỗi trang có một URL cho từng ngôn ngữ, cùng trỏ hreflang sang nhau
  const url = (locale: (typeof LOCALES)[number], path: string) => `${origin}${localePath(locale, path)}`;
  return pages.flatMap(({ path, locales: available = LOCALES, ...page }) => {
    const locales = available.filter((locale) => enabled.includes(locale) && !hidden.has(localePath(locale, path)));
    const languages = Object.fromEntries(locales.map((locale) => [locale, url(locale, path)]));
    return locales.map((locale) => ({
      ...page,
      url: url(locale, path),
      alternates: locales.length > 1 ? { languages } : undefined,
    }));
  });
}
