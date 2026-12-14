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
    listPublishedPosts(locale),
    listPublicPostCategories(locale),
    getSiteContent("blog", locale),
  ]);

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-page pt-[69px] sm:pt-[73px]">
        <section className="border-b border-line bg-surface">
          <div className="mx-auto grid max-w-[1536px] grid-cols-1 px-4 py-10 lg:grid-cols-12 lg:px-[120px]">
            <div className="flex flex-col gap-2 lg:col-span-8">
              <h1 className="text-4xl leading-[1.2] font-semibold text-ink/90 md:text-[60px]">{content.title}</h1>
              <p className="text-base leading-[1.4] text-ink/60 md:text-xl">{content.description}</p>
              {/* Link thật tới trang chuyên mục để công cụ tìm kiếm đi theo được (tab lọc bên dưới là nút) */}
              {categories.length > 0 && (
                <nav aria-label={t.nav.destinations} className="pt-4">
                  <ul className="flex flex-wrap gap-2">
                    {categories.map((category) => (
                      <li key={category.slug}>
                        <Link
                          href={href(`/danh-muc/${category.slug}`)}
                          className="block rounded-full border border-line px-4 py-1.5 text-sm text-ink/80 transition-colors hover:border-primary hover:text-primary"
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

        <section className="mx-auto max-w-[1536px] px-4 pb-10 lg:px-[120px]">
          <BlogExplorer posts={posts} categories={categories} searchPlaceholder={content.search} />
        </section>
      </main>
      <Footer />
      <MascotButton />
    </>
  );
}
