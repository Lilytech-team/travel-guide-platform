import Image from "next/image";
import Link from "next/link";
import { getI18n } from "@/lib/i18n/server";
import { listFeaturedPosts } from "@/lib/posts/featured";
import { getSiteContent } from "@/lib/site/store";

export async function FeaturedPosts() {
  const { locale, t, href } = await getI18n();
  const [featured, ads] = await Promise.all([listFeaturedPosts(locale), getSiteContent("ads", locale)]);
  const banners = [
    { src: ads.ad1Image, link: ads.ad1Href },
    { src: ads.ad2Image, link: ads.ad2Href },
  ].filter((banner) => banner.src);

  return (
    <aside className="flex flex-col gap-4">
      {featured.length > 0 && (
        <section className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-4 shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
          <h2 className="text-base leading-6 font-semibold text-ink">{t.blog.featuredPosts}</h2>
          <ul className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 xl:grid-cols-1">
            {featured.map((post) => (
              <li key={post.key}>
                <Link href={href(post.href)} className="group flex flex-col gap-4">
                  <div className="relative h-[108px] overflow-hidden rounded">
                    <Image
                      src={post.image}
                      alt=""
                      fill
                      sizes="(min-width: 1280px) 200px, (min-width: 640px) 33vw, 100vw"
                      unoptimized={post.image.startsWith("/uploads/") || post.image.startsWith("http")}
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <h3 className="text-xs leading-[1.3] text-ink group-hover:text-primary">{post.title}</h3>
                    <span className="flex items-center gap-1 text-[10px] leading-[1.4] text-ink/60">
                      <Image src="/images/icon-user-circle.svg" alt="" width={16} height={16} />
                      {post.author}
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {banners.map((banner) => (
        <a
          key={banner.src}
          href={banner.link || "#"}
          {...(banner.link ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          className="relative hidden h-[392px] overflow-hidden rounded-2xl xl:block"
        >
          <Image
            src={banner.src}
            alt={t.common.ad}
            fill
            sizes="200px"
            unoptimized={banner.src.startsWith("/uploads/") || banner.src.startsWith("http")}
            className="object-cover"
          />
        </a>
      ))}
    </aside>
  );
}
