import type { Metadata } from "next";
import Image from "next/image";
import { ContactForm } from "@/components/contact-form";
import { Footer } from "@/components/footer";
import { MascotButton } from "@/components/mascot-button";
import { Navbar } from "@/components/navbar";
import { alternates, getI18n } from "@/lib/i18n/server";
import { getSiteContent } from "@/lib/site/store";

const FALLBACK_HERO = "/images/hero-siberia.svg";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();
  const { title, description } = await getSiteContent("contact", locale);
  return { title: title || t.contact.title, description, alternates: alternates(locale, "/contact") };
}

export default async function ContactPage() {
  const { locale, t } = await getI18n();
  const contact = await getSiteContent("contact", locale);
  return (
    <>
      <Navbar />
      <main className="flex-1 bg-surface pt-[69px] sm:pt-[73px]">
        <div className="relative h-[240px] bg-ink/4 sm:h-[400px] lg:h-[658px]">
          <Image
            src={contact.image || FALLBACK_HERO}
            alt=""
            fill
            priority
            sizes="100vw"
            unoptimized
            className="object-cover"
          />
        </div>

        <div className="mx-auto max-w-[1536px] px-4 lg:px-[120px]">
          <section className="grid grid-cols-1 gap-6 border-b border-line py-10 lg:grid-cols-2 lg:py-12">
            <h1 className="text-[32px] leading-[1.2] font-medium text-balance text-ink/90 lg:text-5xl">
              {contact.title}
            </h1>
            <div className="flex flex-col">
              <p className="text-lg leading-[1.4] font-medium whitespace-pre-line text-ink/60 lg:text-2xl">
                {contact.description}
              </p>
              <a
                href={`mailto:${contact.email}`}
                className="w-fit py-6 text-2xl leading-[1.24] font-medium break-all text-primary hover:underline lg:text-[32px]"
              >
                {contact.email}
              </a>
            </div>
          </section>

          <div className="grid grid-cols-1 gap-12 py-10 lg:grid-cols-2 lg:gap-20 lg:py-12">
            <section aria-labelledby="contact-form-title" className="flex flex-col">
              <h2
                id="contact-form-title"
                className="pb-6 text-2xl leading-[1.24] font-medium text-ink/90 lg:text-[32px]"
              >
                {t.contact.formTitle}
              </h2>
              <ContactForm />
            </section>

            <section aria-labelledby="contact-address-title" className="flex flex-col">
              <h2
                id="contact-address-title"
                className="pb-6 text-2xl leading-[1.24] font-medium text-ink/90 lg:text-[32px]"
              >
                {t.contact.address}
              </h2>
              <a
                href={contact.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t.contact.mapLabel}
                className="relative block h-[240px] overflow-hidden rounded-2xl bg-ink/4 sm:h-[342px]"
              >
                <Image
                  src="/images/cover-siberia.svg"
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="object-cover transition-transform duration-300 hover:scale-105"
                />
              </a>
              <address className="flex flex-col gap-2 py-6 not-italic">
                <p className="text-lg leading-[1.5] text-ink/90 lg:text-xl">{contact.address}</p>
                <p className="text-lg leading-[1.5] font-medium text-ink/90 lg:text-xl">{contact.hours}</p>
                {contact.phone && (
                  <a
                    href={`tel:${contact.phone.replace(/[^0-9+]/g, "")}`}
                    className="w-fit text-lg leading-[1.5] font-medium text-primary hover:underline lg:text-xl"
                  >
                    {contact.phone}
                  </a>
                )}
              </address>
            </section>
          </div>
        </div>
      </main>
      <Footer />
      <MascotButton />
    </>
  );
}
