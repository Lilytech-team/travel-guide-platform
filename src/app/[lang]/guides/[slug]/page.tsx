import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookingBand } from "@/components/booking-band";
import { ChatButtons, type ChatLink } from "@/components/chat-buttons";
import { Footer } from "@/components/footer";
import { GuideCard, GuidePortrait } from "@/components/guide-card";
import { MascotButton } from "@/components/mascot-button";
import { Navbar } from "@/components/navbar";
import { getPublicGuide, listPublicGuides } from "@/lib/guides/public";
import { format, OG_LOCALE } from "@/lib/i18n/config";
import { alternates, getI18n, getLocale } from "@/lib/i18n/server";
import { telegramHref, whatsappHref } from "@/lib/contact-links";
import { absoluteImage, absoluteUrl, breadcrumbLd, inLanguage, JsonLd } from "@/lib/seo/json-ld";
import { siteOrigin } from "@/lib/site/seo";
import { getSiteContent } from "@/lib/site/store";

const OTHERS_COUNT = 4;

/** Cache Components cần ít nhất một slug; chưa có hồ sơ nào thì dựng thử một trang 404. */
export async function generateStaticParams() {
  const guides = await listPublicGuides();
  return guides.length ? guides.map(({ slug }) => ({ slug })) : [{ slug: "chua-co-huong-dan-vien" }];
}

export async function generateMetadata({ params }: PageProps<"/[lang]/guides/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const locale = await getLocale();
  const guide = await getPublicGuide(slug, locale);
  if (!guide) return {};
  const description = (guide.summary || guide.bio[0] || guide.title).slice(0, 300);
  return {
    title: guide.title ? `${guide.name} – ${guide.title}` : guide.name,
    description,
    alternates: alternates(locale, `/guides/${guide.slug}`),
    openGraph: {
      type: "profile",
      locale: OG_LOCALE[locale],
      title: guide.name,
      description,
      images: guide.photo ? [guide.photo] : undefined,
    },
  };
}

export default async function GuidePage({ params }: PageProps<"/[lang]/guides/[slug]">) {
  const { slug } = await params;
  const { locale, t, href } = await getI18n();
  const [guide, guides, seo, footer, guidesPage] = await Promise.all([
    getPublicGuide(slug, locale),
    listPublicGuides(locale),
    getSiteContent("seo", locale),
    getSiteContent("footer", locale),
    getSiteContent("guides", locale),
  ]);
  if (!guide) notFound();

  const origin = siteOrigin(seo);
  const path = `/guides/${guide.slug}`;
  const others = guides.filter((other) => other.slug !== guide.slug).slice(0, OTHERS_COUNT);
  const withName = (text: string) => format(text, { name: guide.name });
  // Link riêng của hướng dẫn viên; chưa có link nào thì dùng liên hệ chung trong trang quản trị
  const contact = guide.whatsapp || guide.telegram ? guide : guidesPage;
  const message = withName(guidesPage.chatMessage);
  const whatsapp = whatsappHref(contact.whatsapp, message);
  const telegram = telegramHref(contact.telegram, message);
  const chats: ChatLink[] = [
    ...(whatsapp ? [{ app: "whatsapp" as const, href: whatsapp, label: guidesPage.whatsappButton }] : []),
    ...(telegram ? [{ app: "telegram" as const, href: telegram, label: guidesPage.telegramButton }] : []),
  ];
  const facts = [
    guide.experienceYears !== null && { label: guidesPage.experienceLabel, value: format(t.guides.years, { count: guide.experienceYears }) },
    guide.languages.length > 0 && { label: guidesPage.languagesLabel, value: guide.languages.join(", ") },
    guide.regions.length > 0 && { label: guidesPage.regionsLabel, value: guide.regions.join(", ") },
  ].filter((fact): fact is { label: string; value: string } => Boolean(fact));

  return (
    <>
      <JsonLd
        data={[
          breadcrumbLd(origin, locale, [
            [t.nav.home, "/"],
            [guidesPage.title, "/guides"],
            [guide.name, path],
          ]),
          {
            "@type": "Person",
            name: guide.name,
            jobTitle: guide.title || undefined,
            description: guide.summary || undefined,
            image: guide.photo ? absoluteImage(origin, guide.photo) : undefined,
            knowsLanguage: guide.languages.length ? guide.languages : undefined,
            url: absoluteUrl(origin, locale, path),
            worksFor: { "@type": "TravelAgency", name: footer.brandName },
            inLanguage: inLanguage(locale),
          },
        ]}
      />
      <Navbar />
      <main className="flex-1 bg-surface pt-[72px]">
        <div className="mx-auto grid max-w-[1320px] gap-10 px-5 pt-10 pb-16 lg:grid-cols-12 lg:gap-16 lg:px-10 lg:pt-16 lg:pb-24">
          <div className="lg:col-span-5">
            <div className="relative aspect-[4/5] overflow-hidden bg-[#0b1722] lg:sticky lg:top-28">
              <GuidePortrait guide={guide} priority sizes="(min-width: 1024px) 40vw, 100vw" />
            </div>
          </div>

          <article className="flex flex-col gap-8 lg:col-span-7 lg:pt-4">
            <nav aria-label={t.blog.breadcrumb}>
              <ol className="flex flex-wrap items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-ink/50 uppercase">
                <li>
                  <Link href={href("/")} className="hover:text-ink">
                    {t.nav.home}
                  </Link>
                </li>
                <li aria-hidden>/</li>
                <li>
                  <Link href={href("/guides")} className="hover:text-ink">
                    {guidesPage.title}
                  </Link>
                </li>
              </ol>
            </nav>

            <header className="flex flex-col gap-4">
              {guide.title && (
                <p className="flex items-center gap-3 text-xs font-semibold tracking-[0.22em] text-ink/55 uppercase">
                  <span aria-hidden="true" className="h-px w-10 bg-accent" />
                  {guide.title}
                </p>
              )}
              <h1 className="font-display text-5xl leading-[1.05] font-medium tracking-[-0.01em] text-ink md:text-7xl">
                {guide.name}
              </h1>
              {guide.summary && <p className="max-w-[640px] text-lg leading-[1.7] text-ink/60 md:text-xl">{guide.summary}</p>}
            </header>

            {facts.length > 0 && (
              <dl className="grid grid-cols-1 border-y border-ink/10 sm:grid-cols-3">
                {facts.map((fact) => (
                  <div
                    key={fact.label}
                    className="flex flex-col gap-1 py-5 sm:pr-6 sm:[&:not(:first-child)]:border-l sm:[&:not(:first-child)]:border-ink/10 sm:[&:not(:first-child)]:pl-6"
                  >
                    <dt className="text-[11px] font-semibold tracking-[0.18em] text-ink/45 uppercase">{fact.label}</dt>
                    <dd className="text-base leading-[1.5] text-ink">{fact.value}</dd>
                  </div>
                ))}
              </dl>
            )}

            {guide.bio.length > 0 && (
              <section aria-labelledby="guide-about" className="flex flex-col gap-5">
                <h2 id="guide-about" className="font-display text-3xl font-medium text-ink">
                  {guidesPage.aboutTitle}
                </h2>
                {guide.bio.map((paragraph, i) => (
                  <p key={i} className="text-[17px] leading-[1.8] whitespace-pre-line text-ink/85">
                    {paragraph}
                  </p>
                ))}
              </section>
            )}

            {guide.gallery.length > 0 && (
              <section aria-labelledby="guide-gallery" className="flex flex-col gap-5">
                <h2 id="guide-gallery" className="font-display text-3xl font-medium text-ink">
                  {guidesPage.galleryTitle}
                </h2>
                <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">
                  {guide.gallery.map((src, i) => (
                    <li key={src} className="relative aspect-square overflow-hidden bg-[#0b1722]">
                      <a href={src} target="_blank" rel="noopener" className="group block size-full">
                        <Image
                          src={src}
                          alt={format(t.guides.photoOf, { index: i + 1, name: guide.name })}
                          fill
                          sizes="(min-width: 1024px) 20vw, (min-width: 640px) 33vw, 50vw"
                          unoptimized={!src.startsWith("/images/")}
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {chats.length > 0 && <p className="-mb-4 font-display text-2xl text-ink">{withName(guidesPage.contactTitle)}</p>}
            <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:flex-wrap">
              {chats.length > 0 ? (
                <ChatButtons links={chats} />
              ) : (
                <Link
                  href={href("/contact")}
                  className="group flex items-center justify-center gap-3 bg-[#0b1722] px-7 py-4 text-sm font-semibold tracking-[0.08em] text-white uppercase transition-colors hover:bg-primary"
                >
                  {withName(guidesPage.contactTitle)}
                  <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
                </Link>
              )}
              <Link
                href={href("/guides")}
                className="flex items-center justify-center border border-ink/20 px-7 py-4 text-sm font-semibold tracking-[0.08em] text-ink uppercase transition-colors hover:border-ink"
              >
                {guidesPage.othersTitle}
              </Link>
            </div>
          </article>
        </div>

        {others.length > 0 && (
          <section aria-labelledby="other-guides" className="border-t border-ink/10 bg-[#f6f3ee]">
            <div className="mx-auto max-w-[1320px] px-5 py-20 lg:px-10 lg:py-24">
              <h2 id="other-guides" className="pb-10 font-display text-4xl font-medium text-ink md:text-5xl">
                {guidesPage.othersTitle}
              </h2>
              <ul className={`grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-8 sm:gap-y-14 ${others.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
                {others.map((other) => (
                  <li key={other.slug}>
                    <GuideCard guide={other} href={href(`/guides/${other.slug}`)} years={t.guides.years} />
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        <BookingBand
          title={withName(guidesPage.ctaTitle)}
          text={guidesPage.ctaText}
          button={withName(guidesPage.contactTitle)}
          chats={chats}
          href={href("/contact")}
        />
      </main>
      <Footer />
      <MascotButton />
    </>
  );
}

/** Slug chưa dựng sẵn phải chờ dữ liệu khi điều hướng; giữ 404 đúng mã */
export const instant = false;
