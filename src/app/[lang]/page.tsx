import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BookingBand } from "@/components/booking-band";
import { Footer } from "@/components/footer";
import { MascotButton } from "@/components/mascot-button";
import { Navbar } from "@/components/navbar";
import { RichText } from "@/components/rich-text";
import { format, formatDay, type Locale } from "@/lib/i18n/config";
import { getI18n, getLocale, pageMetadata } from "@/lib/i18n/server";
import { GuideCard } from "@/components/guide-card";
import { listPublicGuides } from "@/lib/guides/public";
import { listPublicCategoryDetails, listPublishedPosts, type PublicPostCard } from "@/lib/posts/public";
import { postHref } from "@/lib/posts/types";
import { absoluteImage, absoluteUrl, inLanguage, JsonLd } from "@/lib/seo/json-ld";
import { siteOrigin } from "@/lib/site/seo";
import { getSiteContent } from "@/lib/site/store";
import { DEFAULT_LOGOS } from "@/lib/site/theme";

const DEFAULT_HERO = "/images/home/hero-baikal.jpg";
const WHY_IMAGE = "/images/home/olkhon-summer.jpg";
const LATEST_COUNT = 5;
/** Trang chủ hiện tối đa 40 hướng dẫn viên (10 hàng × 4 trên máy tính); còn lại xem ở /guides. */
const GUIDES_COUNT = 40;

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata(await getLocale(), "/");
}

export default async function Home() {
  const { locale, t, href } = await getI18n();
  const [home, destinations, posts, guides, seo, footer, contact, general] = await Promise.all([
    getSiteContent("home", locale),
    listPublicCategoryDetails(locale),
    listPublishedPosts(locale),
    listPublicGuides(locale),
    getSiteContent("seo", locale),
    getSiteContent("footer", locale),
    getSiteContent("contact", locale),
    getSiteContent("general"),
  ]);
  const origin = siteOrigin(seo);
  // Trang /en chỉ giới thiệu bài đã có bản tiếng Anh
  const latest = posts.filter((post) => locale !== "sr" || post.translated).slice(0, LATEST_COUNT);
  const [lead, ...more] = latest;
  // Ảnh hero cũ (hình vẽ SVG) thay bằng ảnh thật; ảnh tải lên ở trang quản trị vẫn được dùng
  const heroImage = home.heroImage && !home.heroImage.endsWith(".svg") ? home.heroImage : DEFAULT_HERO;
  const whyImage = home.whyImage || WHY_IMAGE;
  const highlights = home.highlightsShow ? [home.highlight1, home.highlight2, home.highlight3].filter((item) => item.trim()) : [];
  const reasons = [
    { title: home.why1Title, text: home.why1Text },
    { title: home.why2Title, text: home.why2Text },
    { title: home.why3Title, text: home.why3Text },
  ].filter((reason) => reason.title);
  const sameAs = [footer.facebookUrl, footer.youtubeUrl, footer.tiktokUrl].filter(Boolean);

  return (
    <>
      <JsonLd
        data={[
          {
            "@type": "WebSite",
            "@id": `${origin}/#website`,
            name: seo.siteName,
            url: absoluteUrl(origin, locale, "/"),
            inLanguage: inLanguage(locale),
            publisher: { "@id": `${origin}/#org` },
          },
          {
            "@type": seo.schemaType,
            "@id": `${origin}/#org`,
            name: footer.brandName,
            url: absoluteUrl(origin, locale, "/"),
            description: seo.description,
            logo: absoluteImage(origin, general.headerLogo || DEFAULT_LOGOS.header),
            image: absoluteImage(origin, heroImage),
            email: contact.email || undefined,
            telephone: contact.phone || undefined,
            address: contact.address ? { "@type": "PostalAddress", streetAddress: contact.address } : undefined,
            areaServed: seo.areaServed ? { "@type": "Place", name: seo.areaServed } : undefined,
            knowsLanguage: general.serbianEnabled ? ["en", "sr"] : ["en"],
            sameAs: sameAs.length ? sameAs : undefined,
          },
        ]}
      />
      <Navbar />
      <main className={home.heroShow ? "flex-1" : "flex-1 pt-[72px]"}>
        {/* Hero toàn màn hình bằng ảnh thật, chữ tiêu đề có chân như tạp chí du lịch */}
        {home.heroShow && (
        <section className="relative isolate flex min-h-[640px] items-end overflow-hidden bg-dark lg:min-h-[calc(100vh-72px)] lg:max-h-[920px]">
          <Image
            src={heroImage}
            alt=""
            fill
            priority
            sizes="100vw"
            unoptimized={!heroImage.startsWith("/images/")}
            className="-z-10 object-cover"
          />
          <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,color-mix(in_srgb,var(--site-dark)_78%,transparent)_0%,color-mix(in_srgb,var(--site-dark)_35%,transparent)_55%,color-mix(in_srgb,var(--site-dark)_10%,transparent)_100%),linear-gradient(0deg,color-mix(in_srgb,var(--site-dark)_70%,transparent)_0%,transparent_45%)]" />
          <div className="mx-auto w-full max-w-[1320px] px-5 pt-32 pb-10 lg:px-10 lg:pb-14">
            <div className="flex max-w-[760px] flex-col gap-6 text-white">
              <p className="flex items-center gap-3 text-xs font-semibold tracking-[0.22em] text-white/80 uppercase">
                <span aria-hidden="true" className="h-px w-10 bg-accent" />
                {home.heroEyebrow}
              </p>
              <h1 className="font-display text-[44px] leading-[1.05] font-medium tracking-[-0.01em] text-balance md:text-7xl">
                {home.heroTitle}
              </h1>
              <p className="max-w-[600px] text-base leading-[1.7] text-white/80 md:text-lg">
                <RichText text={home.heroDescription} href={href} />
              </p>
              <div className="flex flex-col gap-3 pt-3 sm:flex-row">
                <Link
                  href={href(home.heroPrimaryHref)}
                  className="group flex items-center justify-center gap-3 bg-accent px-7 py-4 text-sm font-semibold tracking-[0.08em] text-dark uppercase transition-colors hover:bg-white"
                >
                  {home.heroPrimaryCta}
                  <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
                </Link>
                <Link
                  href={href(home.heroSecondaryHref)}
                  className="flex items-center justify-center border border-white/50 px-7 py-4 text-sm font-semibold tracking-[0.08em] text-white uppercase transition-colors hover:border-white hover:bg-white/10"
                >
                  {home.heroSecondaryCta}
                </Link>
              </div>
            </div>
            {highlights.length > 0 && (
            <ul className="mt-14 grid grid-cols-1 border-t border-white/20 text-white sm:grid-cols-3 lg:mt-20">
              {highlights.map((item, i) => (
                <li key={i} className="flex items-center gap-4 py-5 sm:pr-6 sm:[&:not(:first-child)]:border-l sm:[&:not(:first-child)]:border-white/20 sm:[&:not(:first-child)]:pl-6">
                  <span className="font-display text-2xl text-accent italic">0{i + 1}</span>
                  <span className="text-sm leading-snug text-white/85">{item}</span>
                </li>
              ))}
            </ul>
            )}
          </div>
        </section>
        )}

        {home.destinationsShow && destinations.length > 0 && (
          <section id="destinations" aria-labelledby="destinations-title" className="scroll-mt-24 bg-soft">
            {/* Menu đã lưu trước đây có thể còn trỏ tới /#diem-den */}
            <span id="diem-den" aria-hidden className="block scroll-mt-24" />
            <div className="mx-auto flex max-w-[1320px] flex-col gap-12 px-5 py-20 lg:px-10 lg:py-28">
              <SectionHeading
                id="destinations-title"
                eyebrow={home.destinationsEyebrow}
                title={home.destinationsTitle}
                text={<RichText text={home.destinationsDescription} href={href} />}
              />
              <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {destinations.map((place, i) => (
                  <li key={place.slug}>
                    <Link
                      href={href(`/category/${place.slug}`)}
                      className="group relative flex aspect-[4/3] flex-col justify-end sm:aspect-[4/5] overflow-hidden bg-dark p-7 text-white"
                    >
                      <Image
                        src={place.image}
                        alt=""
                        fill
                        priority={i < 3}
                        unoptimized={!place.image.startsWith("/images/")}
                        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                      />
                      <span className="absolute inset-0 bg-[linear-gradient(180deg,transparent_40%,color-mix(in_srgb,var(--site-dark)_82%,transparent)_100%)]" />
                      <span className="relative flex flex-col gap-3">
                        <span className="text-[11px] font-semibold tracking-[0.2em] text-white/70 uppercase">
                          {format(t.home.postsCount, { count: place.postCount })}
                        </span>
                        <span className="font-display text-[32px] leading-[1.1]">{place.name}</span>
                        <span className="flex items-center gap-2 text-xs font-semibold tracking-[0.14em] text-accent uppercase">
                          {home.destinationsButton}
                          <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {home.latestShow && lead && (
          <section aria-labelledby="latest-title" className="bg-surface">
            <div className="mx-auto flex max-w-[1320px] flex-col gap-12 px-5 py-20 lg:px-10 lg:py-28">
              <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
                <SectionHeading id="latest-title" eyebrow={home.latestEyebrow} title={home.latestTitle} text={<RichText text={home.latestDescription} href={href} />} />
                <Link
                  href={href("/blog")}
                  className="shrink-0 border-b border-ink/30 pb-1 text-xs font-semibold tracking-[0.14em] text-ink uppercase transition-colors hover:border-ink"
                >
                  {home.latestButton} →
                </Link>
              </div>
              <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
                <article className="group relative flex flex-col gap-6 lg:col-span-7">
                  <div className="relative aspect-[16/10] overflow-hidden bg-dark">
                    <Image
                      src={lead.image}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 58vw, 100vw"
                      unoptimized={!lead.image.startsWith("/images/")}
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex flex-col gap-3">
                    <PostMeta post={lead} locale={locale} />
                    <h3 className="font-display text-3xl leading-[1.2] text-ink md:text-[40px]">
                      <Link href={href(postHref(lead.slug))} className="after:absolute after:inset-0 group-hover:underline decoration-1 underline-offset-[6px]">
                        {lead.title}
                      </Link>
                    </h3>
                    {lead.excerpt && <p className="line-clamp-3 max-w-[640px] text-base leading-[1.7] text-ink/65">{lead.excerpt}</p>}
                  </div>
                </article>
                <ul className="flex flex-col divide-y divide-ink/10 border-y border-ink/10 lg:col-span-5 lg:self-start">
                  {more.map((post) => (
                    <li key={post.slug}>
                      <article className="group relative flex gap-5 py-5">
                        <div className="relative aspect-[4/3] w-32 shrink-0 overflow-hidden bg-dark sm:w-40">
                          <Image
                            src={post.image}
                            alt=""
                            fill
                            sizes="160px"
                            unoptimized={!post.image.startsWith("/images/")}
                            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                          />
                        </div>
                        <div className="flex min-w-0 flex-col justify-center gap-2">
                          <PostMeta post={post} locale={locale} />
                          <h3 className="font-display text-lg leading-[1.3] text-ink md:text-xl">
                            <Link href={href(postHref(post.slug))} className="after:absolute after:inset-0 group-hover:underline decoration-1 underline-offset-4">
                              {post.title}
                            </Link>
                          </h3>
                        </div>
                      </article>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        )}

        {home.guidesShow && guides.length > 0 && (
          <section aria-labelledby="guides-title" className="border-t border-ink/8 bg-surface">
            <div className="mx-auto flex max-w-[1320px] flex-col gap-12 px-5 py-20 lg:px-10 lg:py-28">
              <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
                <SectionHeading id="guides-title" eyebrow={home.guidesEyebrow} title={home.guidesTitle} text={<RichText text={home.guidesDescription} href={href} />} />
                <Link
                  href={href("/guides")}
                  className="shrink-0 border-b border-ink/30 pb-1 text-xs font-semibold tracking-[0.14em] text-ink uppercase transition-colors hover:border-ink"
                >
                  {home.guidesButton} →
                </Link>
              </div>
              <ul className={`grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-8 sm:gap-y-14 ${guides.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
                {guides.slice(0, GUIDES_COUNT).map((guide) => (
                  <li key={guide.slug}>
                    <GuideCard guide={guide} href={href(`/guides/${guide.slug}`)} years={t.guides.years} />
                  </li>
                ))}
              </ul>
              {guides.length > GUIDES_COUNT && (
                <Link
                  href={href("/guides")}
                  className="group flex items-center justify-center gap-3 self-center border border-ink/20 px-7 py-4 text-sm font-semibold tracking-[0.08em] text-ink uppercase transition-colors hover:border-ink"
                >
                  {format(t.guides.viewAllCount, { count: guides.length })}
                  <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
                </Link>
              )}
            </div>
          </section>
        )}

        {home.whyShow && reasons.length > 0 && (
          <section aria-labelledby="why-title" className="bg-soft">
            <div className="mx-auto grid max-w-[1320px] items-center gap-12 px-5 py-20 lg:grid-cols-12 lg:gap-16 lg:px-10 lg:py-28">
              <div className="relative aspect-[4/5] overflow-hidden lg:col-span-5">
                <Image
                  src={whyImage}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 40vw, 100vw"
                  unoptimized={!whyImage.startsWith("/images/")}
                  className="object-cover"
                />
              </div>
              <div className="flex flex-col gap-10 lg:col-span-7">
                <SectionHeading id="why-title" eyebrow={home.whyEyebrow} title={home.whyTitle} />
                <ol className="flex flex-col">
                  {reasons.map((reason, i) => (
                    <li key={reason.title} className="grid grid-cols-[56px_1fr] gap-x-4 border-t border-ink/12 py-7 last:border-b">
                      <span className="font-display text-3xl text-primary italic">0{i + 1}</span>
                      <div className="flex flex-col gap-2">
                        <h3 className="font-display text-2xl leading-[1.25] text-ink">{reason.title}</h3>
                        <p className="max-w-[560px] text-base leading-[1.7] text-ink/60">
                          <RichText text={reason.text} href={href} />
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </section>
        )}

        {home.ctaShow && <BookingBand title={home.ctaTitle} text={home.ctaDescription} button={home.ctaButton} />}
      </main>
      <Footer />
      <MascotButton />
    </>
  );
}

function SectionHeading({ id, eyebrow, title, text, dark }: { id: string; eyebrow?: string; title: string; text?: React.ReactNode; dark?: boolean }) {
  return (
    <div className="flex max-w-[720px] flex-col gap-4">
      {eyebrow && (
        <p className={`flex items-center gap-3 text-xs font-semibold tracking-[0.22em] uppercase ${dark ? "text-white/70" : "text-ink/55"}`}>
          <span aria-hidden="true" className="h-px w-10 bg-accent" />
          {eyebrow}
        </p>
      )}
      <h2 id={id} className={`font-display text-4xl leading-[1.12] font-medium tracking-[-0.01em] md:text-5xl ${dark ? "text-white" : "text-ink"}`}>
        {title}
      </h2>
      {text && <p className={`text-base leading-[1.7] md:text-lg ${dark ? "text-white/70" : "text-ink/60"}`}>{text}</p>}
    </div>
  );
}

function PostMeta({ post, locale }: { post: PublicPostCard; locale: Locale }) {
  return (
    <p className="flex items-center gap-3 text-[11px] font-semibold tracking-[0.16em] uppercase">
      {post.category && <span className="text-primary">{post.category.name}</span>}
      {post.category && <span aria-hidden="true" className="h-3 w-px bg-ink/20" />}
      <time dateTime={post.date} className="text-ink/50">
        {formatDay(post.date, locale)}
      </time>
    </p>
  );
}
