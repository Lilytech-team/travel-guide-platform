import type { Metadata } from "next";
import { BookingBand } from "@/components/booking-band";
import { Footer } from "@/components/footer";
import { GuideCard } from "@/components/guide-card";
import { MascotButton } from "@/components/mascot-button";
import { Navbar } from "@/components/navbar";
import { listPublicGuides } from "@/lib/guides/public";
import { alternates, getI18n } from "@/lib/i18n/server";
import { absoluteUrl, breadcrumbLd, inLanguage, JsonLd } from "@/lib/seo/json-ld";
import { siteOrigin } from "@/lib/site/seo";
import { getSiteContent } from "@/lib/site/store";

const PATH = "/guides";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getI18n();
  const { title, description } = await getSiteContent("guides", locale);
  return {
    title,
    description,
    alternates: alternates(locale, PATH),
    openGraph: { type: "website", title, description },
  };
}

export default async function GuidesPage() {
  const { locale, t, href } = await getI18n();
  const [guides, seo, home, content] = await Promise.all([
    listPublicGuides(locale),
    getSiteContent("seo", locale),
    getSiteContent("home", locale),
    getSiteContent("guides", locale),
  ]);
  const origin = siteOrigin(seo);

  return (
    <>
      <JsonLd
        data={[
          breadcrumbLd(origin, locale, [
            [t.nav.home, "/"],
            [content.title, PATH],
          ]),
          {
            "@type": "CollectionPage",
            name: content.title,
            description: content.description,
            url: absoluteUrl(origin, locale, PATH),
            inLanguage: inLanguage(locale),
            mainEntity: {
              "@type": "ItemList",
              itemListElement: guides.map((guide, i) => ({
                "@type": "ListItem",
                position: i + 1,
                url: absoluteUrl(origin, locale, `${PATH}/${guide.slug}`),
                name: guide.name,
              })),
            },
          },
        ]}
      />
      <Navbar />
      <main className="flex-1 bg-surface pt-[72px]">
        <section className="border-b border-ink/8 bg-[#f6f3ee]">
          <div className="mx-auto flex max-w-[1320px] flex-col gap-4 px-5 pt-16 pb-12 lg:px-10 lg:pt-24 lg:pb-16">
            <p className="flex items-center gap-3 text-xs font-semibold tracking-[0.22em] text-ink/55 uppercase">
              <span aria-hidden="true" className="h-px w-10 bg-accent" />
              {content.eyebrow}
            </p>
            <h1 className="font-display text-5xl leading-[1.05] font-medium tracking-[-0.01em] text-ink md:text-7xl">
              {content.title}
            </h1>
            <p className="max-w-[680px] text-base leading-[1.7] text-ink/60 md:text-lg">{content.description}</p>
          </div>
        </section>

        <section className="mx-auto max-w-[1320px] px-5 py-16 lg:px-10 lg:py-24">
          {guides.length > 0 ? (
            <ul className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-8 sm:gap-y-14 lg:grid-cols-3">
              {guides.map((guide, i) => (
                <li key={guide.slug}>
                  <GuideCard guide={guide} href={href(`${PATH}/${guide.slug}`)} years={t.guides.years} priority={i < 3} headingLevel="h2" />
                </li>
              ))}
            </ul>
          ) : (
            <p className="border border-dashed border-line p-10 text-center text-ink/60">{t.guides.empty}</p>
          )}
        </section>

        <BookingBand
          title={home.ctaTitle}
          text={home.ctaDescription}
          button={home.ctaButton}
          href={href("/contact")}
        />
      </main>
      <Footer />
      <MascotButton />
    </>
  );
}
