import { getEnabledLocales } from "@/lib/site/store";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookingBand } from "@/components/booking-band";
import { Footer } from "@/components/footer";
import { MascotButton } from "@/components/mascot-button";
import { Navbar } from "@/components/navbar";
import { PostArticle } from "@/components/post-article";
import { PostCard } from "@/components/post-card";
import { PostComments } from "@/components/post-comments";
import { listPostComments } from "@/lib/comments/public";
import { localePath, OG_LOCALE } from "@/lib/i18n/config";
import { pageMetadata, getI18n, getLocale } from "@/lib/i18n/server";
import { getPublishedPost, listPublishedPosts } from "@/lib/posts/public";
import { postHref } from "@/lib/posts/types";
import { absoluteImage, absoluteUrl, breadcrumbLd, inLanguage, JsonLd } from "@/lib/seo/json-ld";
import { siteOrigin } from "@/lib/site/seo";
import { getSiteContent } from "@/lib/site/store";
import { DEFAULT_LOGOS } from "@/lib/site/theme";

const RELATED_COUNT = 3;

/** Cache Components cần ít nhất một slug; chưa có bài nào thì dựng thử một trang 404. */
export async function generateStaticParams() {
  const posts = await listPublishedPosts();
  return posts.length ? posts.map(({ slug }) => ({ slug })) : [{ slug: "chua-co-bai-viet" }];
}

export async function generateMetadata({ params }: PageProps<"/[lang]/blog/[slug]">): Promise<Metadata> {
  const locale = await getLocale();
  const post = await getPublishedPost((await params).slug, locale);
  if (!post) return {};
  const path = postHref(post.slug);
  // Bài chưa dịch: /en chỉ hiện lại tiếng Việt → không index, canonical về bản tiếng Việt
  const untranslated = locale !== "en" && !post.translated;
  return pageMetadata(locale, path, {
    title: post.title,
    description: post.excerpt,
    alternates: post.translated ? undefined : { canonical: path },
    robots: untranslated ? { index: false, follow: true } : undefined,
    openGraph: {
      type: "article",
      locale: OG_LOCALE[locale],
      alternateLocale: post.translated ? (await getEnabledLocales()).filter((l) => l !== locale).map((l) => OG_LOCALE[l]) : undefined,
      title: post.title,
      description: post.excerpt,
      images: [post.image],
      publishedTime: post.date,
      modifiedTime: post.updated,
      section: post.category?.name,
    },
  });
}

export default async function BlogDetailPage({ params }: PageProps<"/[lang]/blog/[slug]">) {
  const { slug } = await params;
  const { locale, t, href } = await getI18n();
  const [post, comments, allPosts, seo, footer, general, home, menu, blog] = await Promise.all([
    getPublishedPost(slug, locale),
    listPostComments(slug),
    listPublishedPosts(locale),
    getSiteContent("seo", locale),
    getSiteContent("footer", locale),
    getSiteContent("general"),
    getSiteContent("home", locale),
    getSiteContent("headerNav", locale),
    getSiteContent("blog", locale),
  ]);
  if (!post) notFound();

  const origin = siteOrigin(seo);
  const path = postHref(post.slug);
  // Cùng chuyên mục trước, thiếu thì lấy bài mới nhất
  const others = allPosts.filter((p) => p.slug !== post.slug && (locale !== "ru" || p.translated));
  const related = [
    ...others.filter((p) => post.category && p.category?.slug === post.category.slug),
    ...others.filter((p) => !post.category || p.category?.slug !== post.category.slug),
  ].slice(0, RELATED_COUNT);
  const crumbs: [string, string][] = [
    [t.nav.home, "/"],
    [menu.postsLabel, "/blog"],
    ...(post.category ? [[post.category.name, `/category/${post.category.slug}`] as [string, string]] : []),
    [post.title, path],
  ];

  return (
    <>
      <JsonLd
        data={[
          breadcrumbLd(origin, locale, crumbs),
          {
            "@type": "BlogPosting",
            "@id": `${absoluteUrl(origin, locale, path)}#article`,
            headline: post.title,
            description: post.excerpt,
            image: absoluteImage(origin, post.image),
            datePublished: post.date,
            dateModified: post.updated,
            inLanguage: inLanguage(post.translated ? locale : "en"),
            mainEntityOfPage: absoluteUrl(origin, locale, path),
            articleSection: post.category?.name,
            author: { "@type": "Person", name: post.author },
            publisher: {
              "@type": "Organization",
              name: footer.brandName,
              logo: { "@type": "ImageObject", url: absoluteImage(origin, general.headerLogo || DEFAULT_LOGOS.header) },
            },
          },
        ]}
      />
      <Navbar />
      <main className="flex-1 bg-surface pt-[72px]">
        <nav aria-label={t.blog.breadcrumb} className="mx-auto max-w-[1320px] px-5 pt-10 lg:px-10">
          <ol className="flex flex-wrap items-center justify-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-ink/50 uppercase">
            {crumbs.slice(0, -1).map(([name, crumbPath], i) => (
              <li key={crumbPath} className="flex items-center gap-2">
                {i > 0 && <span aria-hidden>/</span>}
                <Link href={localePath(locale, crumbPath)} className="hover:text-ink">
                  {name}
                </Link>
              </li>
            ))}
          </ol>
        </nav>
        <PostArticle post={post} locale={locale} reviewedBy={t.blog.reviewedBy} />
        <BookingBand title={blog.ctaTitle} text={blog.ctaText} button={home.ctaButton} />
        {related.length > 0 && (
          <section aria-labelledby="related-title" className="mx-auto max-w-[1320px] px-5 py-20 lg:px-10 lg:py-24">
            <h2 id="related-title" className="pb-10 font-display text-4xl font-medium text-ink md:text-5xl">
              {blog.relatedTitle}
            </h2>
            <ul className="grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <li key={item.slug}>
                  <PostCard post={item} locale={locale} href={href} />
                </li>
              ))}
            </ul>
          </section>
        )}
        <PostComments postSlug={post.slug} comments={comments} />
      </main>
      <Footer />
      <MascotButton />
    </>
  );
}

/** Slug chưa dựng sẵn phải chờ dữ liệu khi điều hướng; giữ 404 đúng mã */
export const instant = false;
