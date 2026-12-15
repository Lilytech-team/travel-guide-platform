import type { MetadataRoute } from "next";
import { LOCALES, localePath, type Locale } from "@/lib/i18n/config";
import { listPublicGuides } from "@/lib/guides/public";
import { listVisiblePages } from "@/lib/pages/store";
import { listPublicCategoryDetails, listPublishedPosts } from "@/lib/posts/public";
import { siteOrigin } from "@/lib/site/seo";
import { getSiteContent } from "@/lib/site/store";

type Page = Omit<MetadataRoute.Sitemap[number], "url"> & {
  path: string;
  /** Ngôn ngữ có nội dung thật; mặc định mọi ngôn ngữ. Bài chưa dịch chỉ có bản tiếng Việt. */
  locales?: readonly Locale[];
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [seo, posts, categories, infoPages, guides] = await Promise.all([
    getSiteContent("seo"),
    listPublishedPosts(),
    listPublicCategoryDetails(),
    // Trang đã tắt thì không đưa vào sitemap; bật hay tắt giống nhau ở mọi ngôn ngữ
    listVisiblePages("vi"),
    listPublicGuides(),
  ]);
  const origin = siteOrigin(seo);

  const pages: Page[] = [
    { path: "/", changeFrequency: "daily", priority: 1 },
    { path: "/bai-viet", changeFrequency: "daily", priority: 0.8 },
    { path: "/contact", changeFrequency: "yearly", priority: 0.3 },
    { path: "/huong-dan-vien", changeFrequency: "monthly", priority: 0.6 },
    ...guides.map((guide) => ({
      path: `/huong-dan-vien/${guide.slug}`,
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
      return { path: `/danh-muc/${category.slug}`, lastModified: latest, changeFrequency: "weekly" as const, priority: 0.8 };
    }),
    ...posts.map((post) => ({
      path: `/bai-viet/${post.slug}`,
      lastModified: post.updated,
      locales: post.translated ? LOCALES : (["vi"] as const),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];

  // Mỗi trang có một URL cho từng ngôn ngữ, cùng trỏ hreflang sang nhau
  const url = (locale: (typeof LOCALES)[number], path: string) => `${origin}${localePath(locale, path)}`;
  return pages.flatMap(({ path, locales = LOCALES, ...page }) => {
    const languages = Object.fromEntries(locales.map((locale) => [locale, url(locale, path)]));
    return locales.map((locale) => ({
      ...page,
      url: url(locale, path),
      alternates: locales.length > 1 ? { languages } : undefined,
    }));
  });
}
