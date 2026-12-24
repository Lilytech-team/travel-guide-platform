import Image from "next/image";
import Link from "next/link";
import { getI18n } from "@/lib/i18n/server";
import { listVisiblePages } from "@/lib/pages/store";
import { listPublicCategoryDetails } from "@/lib/posts/public";
import { footerLogoClass } from "@/lib/site/logo-size";
import { getSiteContent } from "@/lib/site/store";
import { NewsletterForm } from "./newsletter-form";

const SOCIALS: { label: string; field: "facebookUrl" | "youtubeUrl" | "tiktokUrl"; icon: string; size: number; className: string }[] = [
  { label: "Facebook", field: "facebookUrl", icon: "/images/icon-facebook.svg", size: 16, className: "bg-[#1877F2]" },
  { label: "YouTube", field: "youtubeUrl", icon: "/images/icon-youtube.svg", size: 16, className: "bg-[#FF0000]" },
  { label: "TikTok", field: "tiktokUrl", icon: "/images/icon-tiktok.svg", size: 14, className: "bg-black/90" },
];

/** Footer của site công khai; chữ, thông tin công ty và mạng xã hội sửa ở "Thương hiệu và footer". */
export async function Footer() {
  const { locale, t, href } = await getI18n();
  const [footer, { footerLogo, footerLogoSize }, menu, pages, destinations] = await Promise.all([
    getSiteContent("footer", locale),
    getSiteContent("general"),
    getSiteContent("headerNav", locale),
    listVisiblePages(locale),
    listPublicCategoryDetails(locale),
  ]);
  const f = t.footer;
  const linkGroups = [
    {
      show: footer.exploreShow,
      title: f.explore,
      links: [
        { label: t.nav.home, href: href("/") },
        { label: menu.postsLabel, href: href("/blog") },
        { label: menu.contactLabel, href: href("/contact") },
      ],
    },
    {
      show: footer.destinationsShow,
      title: menu.destinationsLabel,
      links: destinations.map((place) => ({ label: place.name, href: href(`/category/${place.slug}`) })),
    },
    {
      show: footer.infoShow,
      title: f.info,
      links: pages.map((page) => ({ label: page.title, href: href(`/${page.slug}`) })),
    },
  ].filter((group) => group.show && group.links.length > 0);
  // Ô nào để trống trong trang quản trị thì ẩn dòng đó
  const contacts = [
    { icon: "/images/icon-map-pin.svg", text: footer.address },
    { icon: "/images/icon-phone.svg", text: footer.phone },
    { icon: "/images/icon-envelope.svg", text: footer.license },
    { icon: "/images/icon-user.svg", text: footer.responsible },
  ].filter((contact) => contact.text);
  const socials = SOCIALS.filter((social) => footer[social.field]);

  return (
    <footer className="bg-dark text-white">
      <div className="mx-auto flex max-w-[1320px] flex-col gap-14 px-5 pt-20 pb-28 lg:px-10">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12">
          <div className="flex flex-col gap-2 sm:col-span-2 lg:col-span-3 lg:pr-8">
            {footerLogo ? (
              <Image
                src={footerLogo}
                alt={footer.brandName}
                width={240}
                height={56}
                unoptimized
                className={`w-auto object-contain object-left ${footerLogoClass(footerLogoSize)}`}
              />
            ) : (
              // Logo mặc định là chữ tối, không hợp nền footer tối: hiện tên thương hiệu
              <p className="font-display text-[28px] leading-none text-white">{footer.brandName}</p>
            )}
            {footer.tagline && (
              <p className="pt-5 text-base leading-[1.5] font-semibold text-white/90">{footer.tagline}</p>
            )}
            {footer.intro && <p className="pt-2 text-sm leading-[1.7] text-white/55">{footer.intro}</p>}
          </div>

          {linkGroups.map((group) => (
            <nav key={group.title} aria-label={group.title} className="flex flex-col gap-4 lg:col-span-2">
              <h2 className="text-[11px] font-semibold tracking-[0.2em] text-white/45 uppercase">{group.title}</h2>
              <ul className="flex flex-col gap-3">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm leading-5 text-white/75 transition-colors hover:text-white"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          {footer.newsletterShow && (
          <div className="flex flex-col gap-4 sm:col-span-2 lg:col-span-3 lg:pl-4">
            <h2 className="text-[11px] font-semibold tracking-[0.2em] text-white/45 uppercase">{f.newsletter}</h2>
            <p className="text-sm leading-[1.6] text-white/60">{f.newsletterText}</p>
            <NewsletterForm />
          </div>
          )}
        </div>

        <hr className="border-white/12" />

        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <address className="flex flex-col gap-[7px] not-italic">
            {footer.company && <p className="text-sm leading-[1.43] font-semibold text-white">{footer.company}</p>}
            {contacts.map((contact) => (
              <p key={contact.icon} className="flex items-start gap-2 text-sm leading-[1.43] text-white/55">
                <Image src={contact.icon} alt="" width={16} height={16} className="mt-0.5 shrink-0 opacity-60 brightness-0 invert" />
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
                      className="flex size-9 items-center justify-center rounded-full border border-white/25 transition-colors hover:border-white hover:bg-white/10"
                    >
                      <Image src={social.icon} alt="" width={social.size} height={social.size} className="brightness-0 invert" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
            {footer.copyright && (
              <p className="text-xs leading-[1.43] text-white/45 lg:text-right">{footer.copyright}</p>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
