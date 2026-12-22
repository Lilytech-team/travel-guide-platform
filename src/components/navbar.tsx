import Image from "next/image";
import Link from "next/link";
import { getI18n } from "@/lib/i18n/server";
import { getSiteContent } from "@/lib/site/store";
import { headerLogoClass } from "@/lib/site/logo-size";
import { DEFAULT_LOGOS } from "@/lib/site/theme";
import { HEADER_NAV_ITEMS } from "@/lib/site/types";
import { LanguageSwitcher } from "./language-switcher";
import { LoginButton } from "./login-button";

export async function Navbar() {
  const { locale, t, href } = await getI18n();
  const [{ headerLogo, headerLogoSize }, menu] = await Promise.all([
    getSiteContent("general"),
    getSiteContent("headerNav", locale),
  ]);
  // Tên và ẩn/hiện từng mục sửa ở Admin → Menu đầu trang; nút đặt hướng dẫn viên nằm riêng bên phải
  const links = HEADER_NAV_ITEMS.filter((item) => item.id !== "book" && menu[`${item.id}Show`]).map((item) => ({
    href: href(item.href),
    label: menu[`${item.id}Label`],
  }));

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-ink/8 bg-white/92 backdrop-blur-md">
      <div className="mx-auto flex h-[72px] max-w-[1320px] items-center justify-between px-5 lg:px-10">
        <div className="flex items-center gap-8 xl:gap-12">
          <Link href={href("/")} aria-label={t.nav.home} className="shrink-0">
            {headerLogo ? (
              // Logo tải lên có tỉ lệ bất kỳ: chiều cao theo ô "Cỡ logo", chiều rộng theo ảnh. Header cao 72px.
              <Image
                src={headerLogo}
                alt="Logo"
                width={240}
                height={48}
                priority
                unoptimized
                className={`w-auto object-contain object-left ${headerLogoClass(headerLogoSize)}`}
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
                className="relative px-3 py-2 text-xs font-semibold tracking-[0.14em] whitespace-nowrap text-ink/75 uppercase transition-colors after:absolute after:inset-x-3 after:bottom-0 after:h-px after:origin-left after:scale-x-0 after:bg-ink after:transition-transform hover:text-ink hover:after:scale-x-100 xl:px-3.5"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          <LanguageSwitcher />
          <span aria-hidden="true" className="h-5 w-px bg-ink/12" />
          <LoginButton />
          {menu.bookShow && (
            <Link
              href={href("/contact")}
              className="ml-2 hidden bg-[#0b1722] px-5 py-3 text-xs font-semibold tracking-[0.12em] whitespace-nowrap text-white uppercase transition-colors hover:bg-primary xl:block"
            >
              {menu.bookLabel}
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
