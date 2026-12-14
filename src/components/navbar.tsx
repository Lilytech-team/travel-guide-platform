import Image from "next/image";
import Link from "next/link";
import { getI18n } from "@/lib/i18n/server";
import { getSiteContent } from "@/lib/site/store";
import { DEFAULT_LOGOS } from "@/lib/site/theme";
import { LanguageSwitcher } from "./language-switcher";
import { LoginButton } from "./login-button";

export async function Navbar() {
  const [{ t, href }, { headerLogo }] = await Promise.all([getI18n(), getSiteContent("general")]);
  const links = [
    { href: href("/"), label: t.nav.home },
    { href: href("/bai-viet"), label: t.nav.posts },
    { href: href("/#diem-den"), label: t.nav.destinations },
    { href: href("/about"), label: t.nav.about },
    { href: href("/contact"), label: t.nav.contact },
  ];

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-surface/80 backdrop-blur-[10px]">
      <div className="mx-auto flex max-w-[1536px] items-center justify-between px-4 py-4 lg:px-[120px]">
        <div className="flex items-center gap-6 xl:gap-10">
          <Link href={href("/")} aria-label={t.nav.home}>
            {headerLogo ? (
              // Logo tải lên có tỉ lệ bất kỳ: giữ chiều cao, chiều rộng theo ảnh
              <Image
                src={headerLogo}
                alt="Logo"
                width={157}
                height={32}
                priority
                unoptimized
                className="h-6 w-auto max-w-40 object-contain object-left sm:h-8 sm:max-w-[220px]"
              />
            ) : (
              <Image
                src={DEFAULT_LOGOS.header}
                alt="Logo"
                width={157}
                height={32}
                priority
                className="h-auto w-28 sm:w-[157px]"
              />
            )}
          </Link>
          <nav className="hidden items-center lg:flex">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="px-3 py-2 font-roboto text-base leading-6 whitespace-nowrap text-ink/90 transition-colors hover:text-primary xl:px-4"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-stretch self-stretch">
          <div className="hidden items-center pr-3 xl:flex">
            <Link
              href={href("/contact")}
              className="rounded-lg bg-accent px-4 py-2 text-sm leading-5 font-semibold whitespace-nowrap text-ink transition-[filter] hover:brightness-95"
            >
              {t.nav.bookGuide}
            </Link>
          </div>
          <div className="flex items-center gap-3 border-r border-line px-3 sm:px-4">
            <LoginButton />
          </div>
          <LanguageSwitcher />
        </div>
      </div>
    </header>
  );
}
