import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BookingBand } from "@/components/booking-band";
import { Footer } from "@/components/footer";
import { MascotButton } from "@/components/mascot-button";
import { Navbar } from "@/components/navbar";
import { PostCard } from "@/components/post-card";
import { format } from "@/lib/i18n/config";
import { alternates, getI18n } from "@/lib/i18n/server";
import { listPublicCategoryDetails, listPublishedPosts } from "@/lib/posts/public";
import { absoluteImage, absoluteUrl, inLanguage, JsonLd } from "@/lib/seo/json-ld";
import { siteOrigin } from "@/lib/site/seo";
import { getSiteContent } from "@/lib/site/store";
import { DEFAULT_LOGOS } from "@/lib/site/theme";

const DEFAULT_HERO = "/images/hero-siberia.svg";
const LATEST_COUNT = 6;

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getI18n();
  return { alternates: alternates(locale, "/") };
}

export default async function Home() {
  const { locale, t, href } = await getI18n();
  const [home, destinations, posts, seo, footer, contact, general] = await Promise.all([
    getSiteContent("home", locale),
    listPublicCategoryDetails(locale),
    listPublishedPosts(locale),
    getSiteContent("seo", locale),
    getSiteContent("footer", locale),
    getSiteContent("contact", locale),
    getSiteContent("general"),
  ]);
  const origin = siteOrigin(seo);
  const latest = posts.slice(0, LATEST_COUNT);
  const reasons = [
    { title: home.why1Title, text: home.why1Text, icon: ICONS.chat },
    { title: home.why2Title, text: home.why2Text, icon: ICONS.route },
    { title: home.why3Title, text: home.why3Text, icon: ICONS.snow },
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
            "@type": "TravelAgency",
            "@id": `${origin}/#org`,
            name: footer.brandName,
            url: absoluteUrl(origin, locale, "/"),
            description: seo.description,
            logo: absoluteImage(origin, general.headerLogo || DEFAULT_LOGOS.header),
            image: absoluteImage(origin, home.heroImage || seo.ogImage || DEFAULT_HERO),
            email: contact.email || undefined,
            telephone: contact.phone || undefined,
            address: contact.address ? { "@type": "PostalAddress", streetAddress: contact.address } : undefined,
            areaServed: { "@type": "Place", name: "Siberia" },
            knowsLanguage: ["vi", "en", "ru"],
            sameAs: sameAs.length ? sameAs : undefined,
          },
        ]}
      />
      <Navbar />
      <main className="flex-1">
        <section className="relative isolate flex min-h-[620px] items-end overflow-hidden bg-primary-900 lg:min-h-[760px]">
          <Image
            src={home.heroImage || DEFAULT_HERO}
            alt=""
            fill
            priority
            sizes="100vw"
            unoptimized
            className="-z-10 object-cover"
          />
          <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(0,0,0,0.15)_0%,rgba(0,0,0,0.55)_100%)]" />
          <div className="mx-auto w-full max-w-[1536px] px-4 pt-32 pb-16 lg:px-[120px] lg:pb-24">
            <div className="flex max-w-[820px] flex-col gap-6 text-white">
              <h1 className="text-4xl leading-[1.15] font-semibold text-balance md:text-6xl">{home.heroTitle}</h1>
              <p className="max-w-[680px] text-lg leading-[1.5] text-white/85 md:text-xl">{home.heroDescription}</p>
              <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                <Link
                  href={href("/contact")}
                  className="flex items-center justify-center gap-2 rounded-xl bg-accent px-6 py-4 text-base leading-6 font-semibold text-ink transition-[filter] hover:brightness-95"
                >
                  {home.heroPrimaryCta}
                  <Image src="/images/icon-arrow-right.svg" alt="" width={20} height={20} className="invert" />
                </Link>
                <Link
                  href={href("/bai-viet")}
                  className="flex items-center justify-center rounded-xl border border-white/60 px-6 py-4 text-base leading-6 font-semibold text-white transition-colors hover:bg-white/10"
                >
                  {home.heroSecondaryCta}
                </Link>
              </div>
            </div>
          </div>
        </section>

        {destinations.length > 0 && (
          <section id="diem-den" aria-labelledby="destinations-title" className="scroll-mt-24 bg-surface">
            <div className="mx-auto flex max-w-[1536px] flex-col gap-10 px-4 py-16 lg:px-[120px] lg:py-24">
              <SectionHeading id="destinations-title" title={home.destinationsTitle} text={home.destinationsDescription} />
              <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {destinations.map((place, i) => (
                  <li key={place.slug}>
                    <Link
                      href={href(`/danh-muc/${place.slug}`)}
                      className="group relative flex aspect-[4/3] flex-col justify-end overflow-hidden rounded-2xl bg-primary-900 p-6 text-white"
                    >
                      <Image
                        src={place.image}
                        alt=""
                        fill
                        priority={i < 3}
                        unoptimized={!place.image.startsWith("/images/")}
                        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                        className="-z-0 object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <span className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0)_35%,rgba(0,0,0,0.75)_100%)]" />
                      <span className="relative flex flex-col gap-1">
                        <span className="text-2xl leading-[1.2] font-semibold">{place.name}</span>
                        <span className="text-sm text-white/80">{format(t.home.postsCount, { count: place.postCount })}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {latest.length > 0 && (
          <section aria-labelledby="latest-title" className="bg-page">
            <div className="mx-auto flex max-w-[1536px] flex-col gap-10 px-4 py-16 lg:px-[120px] lg:py-24">
              <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
                <SectionHeading id="latest-title" title={home.latestTitle} text={home.latestDescription} />
                <Link
                  href={href("/bai-viet")}
                  className="shrink-0 text-base font-semibold text-primary underline-offset-4 hover:underline"
                >
                  {t.home.viewAll} →
                </Link>
              </div>
              <ul className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3">
                {latest.map((post) => (
                  <li key={post.slug}>
                    <PostCard post={post} locale={locale} href={href} />
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {reasons.length > 0 && (
          <section aria-labelledby="why-title" className="bg-surface">
            <div className="mx-auto flex max-w-[1536px] flex-col gap-10 px-4 py-16 lg:px-[120px] lg:py-24">
              <SectionHeading id="why-title" title={home.whyTitle} />
              <ul className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {reasons.map((reason) => (
                  <li key={reason.title} className="flex flex-col gap-4 rounded-2xl border border-line bg-page p-6">
                    <span className="flex size-12 items-center justify-center rounded-xl bg-primary-50 text-primary">
                      <svg width="26" height="26" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
                        <path d={reason.icon} />
                      </svg>
                    </span>
                    <h3 className="text-xl leading-[1.3] font-semibold text-ink/90">{reason.title}</h3>
                    <p className="text-base leading-[1.6] text-ink/70">{reason.text}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        <BookingBand title={home.ctaTitle} text={home.ctaDescription} button={home.ctaButton} href={href("/contact")} />
      </main>
      <Footer />
      <MascotButton />
    </>
  );
}

function SectionHeading({ id, title, text }: { id: string; title: string; text?: string }) {
  return (
    <div className="flex max-w-[760px] flex-col gap-3">
      <h2 id={id} className="text-3xl leading-[1.2] font-semibold text-ink/90 md:text-[40px]">
        {title}
      </h2>
      {text && <p className="text-lg leading-[1.5] text-ink/60">{text}</p>}
    </div>
  );
}

/** Icon Phosphor (regular), viewBox 256. */
const ICONS = {
  chat: "M128,24A104,104,0,0,0,36.18,176.88L24.83,210.93a16,16,0,0,0,20.24,20.24l34.05-11.35A104,104,0,1,0,128,24Zm0,192a87.87,87.87,0,0,1-44.06-11.81,8,8,0,0,0-6.54-.67L40,216,52.47,178.6a8,8,0,0,0-.66-6.54A88,88,0,1,1,128,216Z",
  route:
    "M200,168a32.06,32.06,0,0,0-31,24H72a32,32,0,0,1,0-64h96a40,40,0,0,0,0-80H72a8,8,0,0,0,0,16h96a24,24,0,0,1,0,48H72a48,48,0,0,0,0,96h97a32,32,0,1,0,31-40Zm0,48a16,16,0,1,1,16-16A16,16,0,0,1,200,216Z",
  snow: "M223.77,150.25a8,8,0,0,1-5.86,9.68L187.57,168l8.14,30.34a8,8,0,0,1-5.66,9.8,8.17,8.17,0,0,1-2.07.27,8,8,0,0,1-7.72-5.93l-10.44-38.92L136,143.86V184l28.48,28.48a8,8,0,0,1-11.32,11.32L128,198.63l-25.16,25.17a8,8,0,0,1-11.32-11.32L120,184V143.86L86.18,163.39,75.74,202.31A8,8,0,0,1,68,208.24a8.17,8.17,0,0,1-2.07-.27,8,8,0,0,1-5.66-9.8L68.43,168l-30.34-8.13a8,8,0,1,1,4.14-15.46l38.92,10.44L114.94,135,81.15,115.53,42.23,126a8.15,8.15,0,0,1-2.07.27,8,8,0,0,1-2.07-15.73L68.43,102.4,60.29,72.06a8,8,0,0,1,15.45-4.14l10.44,38.92L120,126.36V86.23L91.52,57.75a8,8,0,0,1,11.32-11.32L128,71.6l25.16-25.17a8,8,0,0,1,11.32,11.32L136,86.23v40.13l33.82-19.52,10.44-38.92a8,8,0,1,1,15.45,4.14l-8.14,30.34,30.34,8.13a8,8,0,1,1-4.14,15.46l-38.92-10.44L141.06,135l33.77,19.5,38.92-10.44A8,8,0,0,1,223.77,150.25Z",
};
