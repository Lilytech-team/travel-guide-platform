import type { Metadata } from "next";
import { BlogExplorer } from "@/components/blog-explorer";
import { Footer } from "@/components/footer";
import { MascotButton } from "@/components/mascot-button";
import { Navbar } from "@/components/navbar";
import Link from "next/link";
import { alternates, getI18n, getLocale } from "@/lib/i18n/server";
import { listPublicPostCategories, listPublishedPosts } from "@/lib/posts/public";
import { getSiteContent } from "@/lib/site/store";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const { title, description } = await getSiteContent("blog", locale);
  return { title, description, alternates: alternates(locale, "/bai-viet") };
}

export default async function BlogPage() {
  const { locale, t, href } = await getI18n();
  const [posts, categories, content] = await Promise.all([
    listPublishedPosts(locale).then((all) => (locale === "en" ? all.filter((post) => post.translated) : all)),
    listPublicPostCategories(locale),
    getSiteContent("blog", locale),
  ]);

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-surface pt-[72px]">
        <section className="border-b border-ink/8 bg-[#f6f3ee]">
          <div className="mx-auto grid max-w-[1320px] grid-cols-1 px-5 pt-16 pb-12 lg:grid-cols-12 lg:px-10 lg:pt-24 lg:pb-16">
            <div className="flex flex-col gap-4 lg:col-span-8">
              <p className="flex items-center gap-3 text-xs font-semibold tracking-[0.22em] text-ink/55 uppercase">
                <span aria-hidden="true" className="h-px w-10 bg-accent" />
                {t.home.latestEyebrow}
              </p>
              <h1 className="font-display text-5xl leading-[1.05] font-medium tracking-[-0.01em] text-ink md:text-7xl">{content.title}</h1>
              <p className="max-w-[640px] text-base leading-[1.7] text-ink/60 md:text-lg">{content.description}</p>
              {/* Link thật tới trang chuyên mục để công cụ tìm kiếm đi theo được (tab lọc bên dưới là nút) */}
              {categories.length > 0 && (
                <nav aria-label={t.nav.destinations} className="pt-4">
                  <ul className="flex flex-wrap gap-x-6 gap-y-2">
                    {categories.map((category) => (
                      <li key={category.slug}>
                        <Link
                          href={href(`/danh-muc/${category.slug}`)}
                          className="block border-b border-transparent py-1 text-xs font-semibold tracking-[0.14em] text-ink/65 uppercase transition-colors hover:border-ink hover:text-ink"
                        >
                          {category.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              )}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1320px] px-5 pb-16 lg:px-10">
          <BlogExplorer posts={posts} categories={categories} searchPlaceholder={content.search} />
        </section>
      </main>
      <Footer />
      <MascotButton />
    </>
  );
}
