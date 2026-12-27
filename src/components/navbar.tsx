import Image from "next/image";
import Link from "next/link";
import { getI18n } from "@/lib/i18n/server";
import { getSiteContent } from "@/lib/site/store";
import { headerLogoClass } from "@/lib/site/logo-size";
import { DEFAULT_LOGOS } from "@/lib/site/theme";
import { HEADER_NAV_LINKS } from "@/lib/site/types";
import { LanguageSwitcher } from "./language-switcher";
import { LoginButton } from "./login-button";

export async function Navbar() {
  const [{ t, href, locale }, { headerLogo, headerLogoSize, serbianEnabled }] = await Promise.all([getI18n(), getSiteContent("general")]);
  // Chữ và bật/tắt từng phần tử sửa ở "Menu đầu trang" trong quản trị
  const nav = await getSiteContent("headerNav", locale);
  const showLanguage = nav.languageShow && serbianEnabled;
  const links = HEADER_NAV_LINKS.filter((link) => nav[`${link.id}Show`]).map((link) => ({
    id: link.id,
    href: href(nav[`${link.id}Href`]),
    label: nav[`${link.id}Label`],
  }));

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-ink/8 bg-surface/92 backdrop-blur-md">
      <div className="mx-auto flex h-[72px] max-w-[1320px] items-center justify-between gap-4 px-5 lg:px-10">
        {/* Thiếu chỗ (menu tiếng Serbia dài, logo ngang) thì logo co lại, không đẩy nút đăng nhập ra ngoài */}
        <div className="flex min-w-0 items-center gap-6 xl:gap-10">
          {nav.logoShow && (
            <Link href={href("/")} aria-label={t.nav.home} className="flex min-w-16 items-center">
              {headerLogo ? (
                // Logo tải lên có tỉ lệ bất kỳ: chiều cao theo ô "Cỡ logo", chiều rộng theo ảnh. Header cao 72px.
                <Image
                  src={headerLogo}
                  alt="Logo"
                  width={240}
                  height={48}
                  priority
                  unoptimized
                  className={`w-auto min-w-0 object-contain object-left ${headerLogoClass(headerLogoSize)}`}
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
          )}
          <nav className="hidden shrink-0 items-center lg:flex">
            {links.map((link) => (
              <Link
                key={link.id}
                href={link.href}
                className="relative px-2.5 py-2 text-xs font-semibold tracking-[0.14em] whitespace-nowrap text-ink/75 uppercase transition-colors after:absolute after:inset-x-2.5 after:bottom-0 after:h-px after:origin-left after:scale-x-0 after:bg-ink after:transition-transform hover:text-ink hover:after:scale-x-100"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-4">
          {showLanguage && <LanguageSwitcher labels={{ en: nav.languageEnLabel, sr: nav.languageSrLabel }} />}
          {showLanguage && nav.accountShow && <span aria-hidden="true" className="h-5 w-px bg-ink/12" />}
          {nav.accountShow && <LoginButton label={nav.loginLabel} />}
          {nav.bookShow && (
            <Link
              href={href(nav.bookHref)}
              className="ml-2 hidden bg-dark px-5 py-3 text-xs font-semibold tracking-[0.12em] whitespace-nowrap text-white uppercase transition-colors hover:bg-primary xl:block"
            >
              {nav.bookLabel}
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
