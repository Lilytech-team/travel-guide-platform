import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookingBand } from "@/components/booking-band";
import { Footer } from "@/components/footer";
import { MascotButton } from "@/components/mascot-button";
import { Navbar } from "@/components/navbar";
import { PostCard } from "@/components/post-card";
import { format, LOCALES, OG_LOCALE } from "@/lib/i18n/config";
import { alternates, getI18n, getLocale } from "@/lib/i18n/server";
import { listPublicCategoryDetails, listPublishedPosts } from "@/lib/posts/public";
import { postHref } from "@/lib/posts/types";
import { absoluteUrl, breadcrumbLd, inLanguage, JsonLd } from "@/lib/seo/json-ld";
import { siteOrigin } from "@/lib/site/seo";
import { getSiteContent } from "@/lib/site/store";

/** Cache Components cần ít nhất một slug; chưa có chuyên mục nào thì dựng thử một trang 404. */
export async function generateStaticParams() {
  const categories = await listPublicCategoryDetails();
  return categories.length ? categories.map(({ slug }) => ({ slug })) : [{ slug: "chua-co-chuyen-muc" }];
}

async function findCategory(slug: string) {
  const locale = await getLocale();
  const categories = await listPublicCategoryDetails(locale);
  return { locale, categories, category: categories.find((c) => c.slug === slug) ?? null };
}

export async function generateMetadata({ params }: PageProps<"/[lang]/danh-muc/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const { locale, category } = await findCategory(slug);
  if (!category) return {};
  const { t } = await getI18n();
  const description = category.description || format(t.category.postsIn, { count: category.postCount, name: category.name });
  return {
    title: category.name,
    description: description.slice(0, 300),
    alternates: alternates(locale, `/danh-muc/${category.slug}`),
    openGraph: {
      type: "website",
      locale: OG_LOCALE[locale],
      alternateLocale: LOCALES.filter((l) => l !== locale).map((l) => OG_LOCALE[l]),
      title: category.name,
      description,
      images: [category.image],
    },
  };
}

export default async function CategoryPage({ params }: PageProps<"/[lang]/danh-muc/[slug]">) {
  const { slug } = await params;
  const [{ locale, categories, category }, { t, href }] = await Promise.all([findCategory(slug), getI18n()]);
  if (!category) notFound();
  const [allPosts, seo, home] = await Promise.all([
    listPublishedPosts(locale),
    getSiteContent("seo", locale),
    getSiteContent("home", locale),
  ]);
  const posts = allPosts.filter((post) => post.category?.slug === category.slug);
  const others = categories.filter((c) => c.slug !== category.slug);
  const origin = siteOrigin(seo);
  const path = `/danh-muc/${category.slug}`;

  return (
    <>
      <JsonLd
        data={[
          breadcrumbLd(origin, locale, [
            [t.nav.home, "/"],
            [t.nav.posts, "/bai-viet"],
            [category.name, path],
          ]),
          {
            "@type": "CollectionPage",
            name: category.name,
            description: category.description || undefined,
            url: absoluteUrl(origin, locale, path),
            inLanguage: inLanguage(locale),
            mainEntity: {
              "@type": "ItemList",
              itemListElement: posts.map((post, i) => ({
                "@type": "ListItem",
                position: i + 1,
                url: absoluteUrl(origin, locale, postHref(post.slug)),
                name: post.title,
              })),
            },
          },
        ]}
      />
      <Navbar />
      <main className="flex-1 bg-page pt-[69px] sm:pt-[73px]">
        <section className="border-b border-line bg-surface">
          <div className="mx-auto flex max-w-[1536px] flex-col gap-4 px-4 py-10 lg:px-[120px] lg:py-14">
            <nav aria-label={t.blog.breadcrumb}>
              <ol className="flex flex-wrap items-center gap-2 text-sm text-ink/60">
                <li>
                  <Link href={href("/")} className="hover:text-primary">
                    {t.nav.home}
                  </Link>
                </li>
                <li aria-hidden>/</li>
                <li>
                  <Link href={href("/bai-viet")} className="hover:text-primary">
                    {t.nav.posts}
                  </Link>
                </li>
                <li aria-hidden>/</li>
                <li aria-current="page" className="text-ink/90">
                  {category.name}
                </li>
              </ol>
            </nav>
            <h1 className="text-4xl leading-[1.2] font-semibold text-ink/90 md:text-[56px]">{category.name}</h1>
            {category.description && (
              <p className="max-w-[860px] text-lg leading-[1.6] whitespace-pre-line text-ink/70">{category.description}</p>
            )}
            <p className="text-sm text-ink/60">{format(t.category.postsIn, { count: posts.length, name: category.name })}</p>
          </div>
        </section>

        <section className="mx-auto max-w-[1536px] px-4 py-12 lg:px-[120px]">
          {posts.length > 0 ? (
            <ul className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((post, i) => (
                <li key={post.slug}>
                  <PostCard post={post} locale={locale} href={href} priority={i < 3} headingLevel="h2" />
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-xl border border-dashed border-line bg-surface p-10 text-center text-ink/60">
              {t.category.empty}
            </p>
          )}
        </section>

        {others.length > 0 && (
          <nav aria-labelledby="other-destinations" className="mx-auto max-w-[1536px] px-4 pb-14 lg:px-[120px]">
            <h2 id="other-destinations" className="pb-4 text-xl font-semibold text-ink/90">
              {t.category.other}
            </h2>
            <ul className="flex flex-wrap gap-2">
              {others.map((other) => (
                <li key={other.slug}>
                  <Link
                    href={href(`/danh-muc/${other.slug}`)}
                    className="block rounded-full border border-line bg-surface px-4 py-2 text-sm text-ink/90 transition-colors hover:border-primary hover:text-primary"
                  >
                    {other.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}

        <BookingBand title={home.ctaTitle} text={home.ctaDescription} button={home.ctaButton} href={href("/contact")} />
      </main>
      <Footer />
      <MascotButton />
    </>
  );
}

/** Slug chưa dựng sẵn phải chờ dữ liệu khi điều hướng; giữ 404 đúng mã */
export const instant = false;
