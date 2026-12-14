"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { localePath, splitLocale, type Locale } from "@/lib/i18n/config";
import { useI18n } from "./i18n-provider";

const OPTIONS: { locale: Locale; label: string }[] = [
  { locale: "vi", label: "VI" },
  { locale: "en", label: "EN" },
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
    <nav aria-label={t.nav.language} className="flex items-center text-xs font-semibold tracking-[0.12em]">
      {OPTIONS.map((option, i) => {
        const current = option.locale === locale;
        return (
          <span key={option.locale} className="flex items-center">
            {i > 0 && <span aria-hidden className="text-ink/25">/</span>}
            <a
              href={`${localePath(option.locale, path)}${search}`}
              hrefLang={option.locale}
              lang={option.locale}
              aria-current={current ? "true" : undefined}
              className={`px-1.5 py-2 transition-colors ${current ? "text-ink" : "text-ink/40 hover:text-ink/80"}`}
            >
              {option.label}
            </a>
          </span>
        );
      })}
    </nav>
  );
}
