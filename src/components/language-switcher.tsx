"use client";

import Image from "next/image";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { localePath, splitLocale, type Locale } from "@/lib/i18n/config";
import { useI18n } from "./i18n-provider";

const OPTIONS: { locale: Locale; label: string; flag: string }[] = [
  { locale: "en", label: "EN", flag: "/images/flag-gb.svg" },
  { locale: "vi", label: "VI", flag: "/images/flag-vn.svg" },
];

/**
 * Đổi ngôn ngữ, giữ trang đang xem. Dùng thẻ <a> (tải lại toàn trang) vì mỗi
 * ngôn ngữ là một root layout riêng (`<html lang>` khác nhau).
 */
export function LanguageSwitcher() {
  return (
    <Suspense fallback={<Links search="" />}>
      <LanguageLinks />
    </Suspense>
  );
}

function LanguageLinks() {
  const search = useSearchParams().toString();
  return <Links search={search ? `?${search}` : ""} />;
}

function Links({ search }: { search: string }) {
  const { locale, t } = useI18n();
  const { path } = splitLocale(usePathname());

  return (
    <nav aria-label={t.nav.language} className="flex items-center pl-2 text-sm text-ink/90 sm:pl-4">
      {OPTIONS.map((option, i) => {
        const current = option.locale === locale;
        return (
          <span key={option.locale} className="flex items-center">
            {i > 0 && <span aria-hidden className="h-5 w-px bg-white/38" />}
            <a
              href={`${localePath(option.locale, path)}${search}`}
              hrefLang={option.locale}
              lang={option.locale}
              aria-current={current ? "true" : undefined}
              className={`flex items-center gap-2 px-2 transition-opacity ${current ? "" : "opacity-40 hover:opacity-80"}`}
            >
              <Image src={option.flag} alt="" width={27} height={20} />
              <span className="hidden sm:inline">{option.label}</span>
            </a>
          </span>
        );
      })}
    </nav>
  );
}
