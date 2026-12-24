import { getEnabledLocales } from "@/lib/site/store";
import Image from "next/image";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookingBand } from "@/components/booking-band";
import { Footer } from "@/components/footer";
import { MascotButton } from "@/components/mascot-button";
import { Navbar } from "@/components/navbar";
import { PostCard } from "@/components/post-card";
import { format, OG_LOCALE } from "@/lib/i18n/config";
import { pageMetadata, getI18n, getLocale } from "@/lib/i18n/server";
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

export async function generateMetadata({ params }: PageProps<"/[lang]/category/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const { locale, category } = await findCategory(slug);
  if (!category) return {};
  const { t } = await getI18n();
  const description = category.description || format(t.category.postsIn, { count: category.postCount, name: category.name });
  return pageMetadata(locale, `/category/${category.slug}`, {
    title: category.name,
    description: description.slice(0, 300),
    openGraph: {
      type: "website",
      locale: OG_LOCALE[locale],
      alternateLocale: (await getEnabledLocales()).filter((l) => l !== locale).map((l) => OG_LOCALE[l]),
      title: category.name,
      description,
      images: [category.image],
    },
  });
}

export default async function CategoryPage({ params }: PageProps<"/[lang]/category/[slug]">) {
  const { slug } = await params;
  const [{ locale, categories, category }, { t, href }] = await Promise.all([findCategory(slug), getI18n()]);
  if (!category) notFound();
  const [allPosts, seo, home, menu] = await Promise.all([
    listPublishedPosts(locale),
    getSiteContent("seo", locale),
    getSiteContent("home", locale),
    getSiteContent("headerNav", locale),
  ]);
  const posts = allPosts.filter(
    (post) => post.category?.slug === category.slug && (locale !== "ru" || post.translated),
  );
  const others = categories.filter((c) => c.slug !== category.slug);
  const origin = siteOrigin(seo);
  const path = `/category/${category.slug}`;

  return (
    <>
      <JsonLd
        data={[
          breadcrumbLd(origin, locale, [
            [t.nav.home, "/"],
            [menu.postsLabel, "/blog"],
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
      <main className="flex-1 bg-surface pt-[72px]">
        {/* Hero chuyên mục bằng ảnh đại diện điểm đến */}
        <section className="relative isolate flex min-h-[460px] items-end overflow-hidden bg-dark text-white lg:min-h-[560px]">
          <Image
            src={category.image}
            alt=""
            fill
            priority
            sizes="100vw"
            unoptimized={!category.image.startsWith("/images/")}
            className="-z-10 object-cover"
          />
          <div className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,color-mix(in_srgb,var(--site-dark)_85%,transparent)_0%,color-mix(in_srgb,var(--site-dark)_35%,transparent)_55%,color-mix(in_srgb,var(--site-dark)_20%,transparent)_100%)]" />
          <div className="mx-auto flex w-full max-w-[1320px] flex-col gap-5 px-5 pt-24 pb-12 lg:px-10 lg:pb-16">
            <nav aria-label={t.blog.breadcrumb}>
              <ol className="flex flex-wrap items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-white/65 uppercase">
                <li>
                  <Link href={href("/")} className="hover:text-white">
                    {t.nav.home}
                  </Link>
                </li>
                <li aria-hidden>/</li>
                <li>
                  <Link href={href("/blog")} className="hover:text-white">
                    {menu.postsLabel}
                  </Link>
                </li>
                <li aria-hidden>/</li>
                <li aria-current="page" className="text-white">
                  {category.name}
                </li>
              </ol>
            </nav>
            <h1 className="font-display text-5xl leading-[1.05] font-medium tracking-[-0.01em] md:text-7xl">{category.name}</h1>
            {category.description && (
              <p className="max-w-[760px] text-base leading-[1.7] whitespace-pre-line text-white/80 md:text-lg">{category.description}</p>
            )}
            <p className="flex items-center gap-3 text-xs font-semibold tracking-[0.16em] text-white/70 uppercase">
              <span aria-hidden="true" className="h-px w-10 bg-accent" />
              {format(t.category.postsIn, { count: posts.length, name: category.name })}
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-[1320px] px-5 py-16 lg:px-10 lg:py-24">
          {posts.length > 0 ? (
            <ul className="grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((post, i) => (
                <li key={post.slug}>
                  <PostCard post={post} locale={locale} href={href} priority={i < 3} headingLevel="h2" />
                </li>
              ))}
            </ul>
          ) : (
            <p className="border border-dashed border-line bg-surface p-10 text-center text-ink/60">
              {t.category.empty}
            </p>
          )}
        </section>

        {others.length > 0 && (
          <nav aria-labelledby="other-destinations" className="mx-auto max-w-[1320px] px-5 pb-20 lg:px-10">
            <h2 id="other-destinations" className="border-t border-ink/10 pt-10 pb-5 text-xs font-semibold tracking-[0.2em] text-ink/55 uppercase">
              {t.category.other}
            </h2>
            <ul className="flex flex-wrap gap-x-10 gap-y-3">
              {others.map((other) => (
                <li key={other.slug}>
                  <Link
                    href={href(`/category/${other.slug}`)}
                    className="group flex items-center gap-2 font-display text-2xl text-ink transition-colors hover:text-primary"
                  >
                    {other.name}
                    <span aria-hidden="true" className="text-base transition-transform group-hover:translate-x-1">→</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}

        <BookingBand title={home.ctaTitle} text={home.ctaDescription} button={home.ctaButton} />
      </main>
      <Footer />
      <MascotButton />
    </>
  );
}

/** Slug chưa dựng sẵn phải chờ dữ liệu khi điều hướng; giữ 404 đúng mã */
export const instant = false;
