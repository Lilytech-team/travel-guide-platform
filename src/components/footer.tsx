import Image from "next/image";
import Link from "next/link";
import { getI18n } from "@/lib/i18n/server";
import { listVisiblePages } from "@/lib/pages/store";
import { listPublicCategoryDetails } from "@/lib/posts/public";
import { getSiteContent } from "@/lib/site/store";
import { DEFAULT_LOGOS } from "@/lib/site/theme";
import type { FooterContent } from "@/lib/site/types";
import { NewsletterForm } from "./newsletter-form";

const SOCIALS: { label: string; field: keyof FooterContent; icon: string; size: number; className: string }[] = [
  { label: "Facebook", field: "facebookUrl", icon: "/images/icon-facebook.svg", size: 16, className: "bg-[#1877F2]" },
  { label: "YouTube", field: "youtubeUrl", icon: "/images/icon-youtube.svg", size: 16, className: "bg-[#FF0000]" },
  { label: "TikTok", field: "tiktokUrl", icon: "/images/icon-tiktok.svg", size: 14, className: "bg-black/90" },
];

/** Footer của site công khai; chữ, thông tin công ty và mạng xã hội sửa ở "Thương hiệu và footer". */
export async function Footer() {
  const { locale, t, href } = await getI18n();
  const [footer, { footerLogo }, pages, destinations] = await Promise.all([
    getSiteContent("footer", locale),
    getSiteContent("general"),
    listVisiblePages(locale),
    listPublicCategoryDetails(locale),
  ]);
  const f = t.footer;
  const linkGroups = [
    {
      title: f.explore,
      links: [
        { label: t.nav.home, href: href("/") },
        { label: t.nav.posts, href: href("/bai-viet") },
        { label: t.nav.contact, href: href("/contact") },
      ],
    },
    {
      title: t.nav.destinations,
      links: destinations.map((place) => ({ label: place.name, href: href(`/danh-muc/${place.slug}`) })),
    },
    { title: f.info, links: pages.map((page) => ({ label: page.title, href: href(`/${page.slug}`) })) },
  ].filter((group) => group.links.length > 0);
  // Ô nào để trống trong trang quản trị thì ẩn dòng đó
  const contacts = [
    { icon: "/images/icon-map-pin.svg", text: footer.address },
    { icon: "/images/icon-phone.svg", text: footer.phone },
    { icon: "/images/icon-envelope.svg", text: footer.license },
    { icon: "/images/icon-user.svg", text: footer.responsible },
  ].filter((contact) => contact.text);
  const socials = SOCIALS.filter((social) => footer[social.field]);

  return (
    <footer className="border-t border-line bg-[linear-gradient(180deg,var(--color-surface)_27%,var(--color-primary-100)_100%)]">
      <div className="mx-auto flex max-w-[1536px] flex-col gap-10 px-4 py-12 lg:px-[120px]">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-12">
          <div className="flex flex-col gap-2 lg:col-span-3 lg:pr-6">
            {footerLogo ? (
              <Image
                src={footerLogo}
                alt={footer.brandName}
                width={135}
                height={32}
                unoptimized
                className="h-8 w-auto max-w-[220px] object-contain object-left"
              />
            ) : (
              <Image src={DEFAULT_LOGOS.footer} alt={footer.brandName} width={135} height={32} />
            )}
            {footer.tagline && (
              <p className="pt-[15px] text-sm leading-[1.43] font-bold text-ink/90">{footer.tagline}</p>
            )}
            {footer.intro && <p className="text-xs leading-[1.43] text-ink/60">{footer.intro}</p>}
          </div>

          {linkGroups.map((group) => (
            <nav key={group.title} aria-label={group.title} className="flex flex-col gap-3 lg:col-span-2 lg:pl-6">
              <h2 className="text-base leading-6 font-bold text-primary-900">{group.title}</h2>
              <ul className="flex flex-col gap-3">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm leading-5 text-ink/70 transition-colors hover:text-primary"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div className="flex flex-col gap-3 lg:col-span-3">
            <h2 className="text-base leading-6 font-bold text-primary-900">{f.newsletter}</h2>
            <p className="text-xs leading-[1.43] text-ink/60">{f.newsletterText}</p>
            <NewsletterForm />
          </div>
        </div>

        <hr className="border-line" />

        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <address className="flex flex-col gap-[7px] not-italic">
            {footer.company && <p className="text-sm leading-[1.43] font-bold text-primary">{footer.company}</p>}
            {contacts.map((contact) => (
              <p key={contact.icon} className="flex items-start gap-2 text-sm leading-[1.43] text-ink/60">
                <Image src={contact.icon} alt="" width={16} height={16} className="mt-0.5 shrink-0" />
                {contact.text}
              </p>
            ))}
          </address>

          <div className="flex shrink-0 flex-col gap-4 lg:w-[332px] lg:items-end">
            {socials.length > 0 && (
              <ul className="flex gap-3">
                {socials.map((social) => (
                  <li key={social.label}>
                    <a
                      href={footer[social.field]}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.label}
                      className={`flex size-8 items-center justify-center rounded-full transition-opacity hover:opacity-80 ${social.className}`}
                    >
                      <Image src={social.icon} alt="" width={social.size} height={social.size} />
                    </a>
                  </li>
                ))}
              </ul>
            )}
            {footer.copyright && (
              <p className="text-[13px] leading-[1.43] text-ink/60 lg:text-right">{footer.copyright}</p>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
