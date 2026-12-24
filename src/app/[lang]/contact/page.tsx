import type { Metadata } from "next";
import Image from "next/image";
import { ContactForm } from "@/components/contact-form";
import { Footer } from "@/components/footer";
import { MascotButton } from "@/components/mascot-button";
import { Navbar } from "@/components/navbar";
import { pageMetadata, getI18n } from "@/lib/i18n/server";
import { getSiteContent } from "@/lib/site/store";

const MAP_IMAGE = "/images/home/altai-valley.jpg";
const FALLBACK_HERO = "/images/home/olkhon-summer.jpg";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();
  const { title, description } = await getSiteContent("contact", locale);
  return pageMetadata(locale, "/contact", { title: title || t.contact.title, description });
}

export default async function ContactPage() {
  const { locale, t } = await getI18n();
  const contact = await getSiteContent("contact", locale);
  // Ảnh hình vẽ SVG cũ thay bằng ảnh thật; ảnh tải lên ở trang quản trị vẫn được dùng
  const heroImage = contact.image && !contact.image.endsWith(".svg") ? contact.image : FALLBACK_HERO;
  return (
    <>
      <Navbar />
      <main className="flex-1 bg-surface pt-[72px]">
        <div className="relative h-[280px] bg-dark sm:h-[400px] lg:h-[560px]">
          <Image
            src={heroImage}
            alt=""
            fill
            priority
            sizes="100vw"
            unoptimized={!heroImage.startsWith("/images/")}
            className="object-cover"
          />
        </div>

        <div className="mx-auto max-w-[1320px] px-5 lg:px-10">
          <section className="grid grid-cols-1 gap-6 border-b border-ink/10 py-12 lg:grid-cols-2 lg:py-20">
            <h1 className="font-display text-4xl leading-[1.1] font-medium text-balance text-ink lg:text-6xl">
              {contact.title}
            </h1>
            <div className="flex flex-col">
              <p className="text-lg leading-[1.6] whitespace-pre-line text-ink/60 lg:text-xl">
                {contact.description}
              </p>
              <a
                href={`mailto:${contact.email}`}
                className="w-fit py-6 font-display text-2xl leading-[1.24] break-all text-ink underline decoration-accent decoration-2 underline-offset-8 hover:text-primary lg:text-[32px]"
              >
                {contact.email}
              </a>
            </div>
          </section>

          <div className="grid grid-cols-1 gap-12 py-12 lg:grid-cols-2 lg:gap-20 lg:py-20">
            <section aria-labelledby="contact-form-title" className="flex flex-col">
              <h2
                id="contact-form-title"
                className="pb-6 font-display text-3xl leading-[1.2] font-medium text-ink lg:text-4xl"
              >
                {t.contact.formTitle}
              </h2>
              <ContactForm
                show={{ phone: contact.phoneShow, travelDate: contact.travelDateShow, groupSize: contact.groupSizeShow }}
              />
            </section>

            <section aria-labelledby="contact-address-title" className="flex flex-col">
              <h2
                id="contact-address-title"
                className="pb-6 font-display text-3xl leading-[1.2] font-medium text-ink lg:text-4xl"
              >
                {t.contact.address}
              </h2>
              {contact.mapShow && (
              <a
                href={contact.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t.contact.mapLabel}
                className="relative block h-[240px] overflow-hidden bg-dark sm:h-[342px]"
              >
                <Image
                  src={contact.mapImage || MAP_IMAGE}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  unoptimized={Boolean(contact.mapImage) && !contact.mapImage.startsWith("/images/")}
                  className="object-cover transition-transform duration-700 ease-out hover:scale-[1.04]"
                />
              </a>
              )}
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
