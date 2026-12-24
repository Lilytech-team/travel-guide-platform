"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { LOCALES, localePath, splitLocale, type Locale } from "@/lib/i18n/config";
import { useI18n } from "./i18n-provider";

type Labels = Record<Locale, string>;

/**
 * Đổi ngôn ngữ, giữ trang đang xem. Dùng thẻ <a> (tải lại toàn trang) vì mỗi
 * ngôn ngữ là một root layout riêng (`<html lang>` khác nhau).
 */
export function LanguageSwitcher({ labels }: { labels: Labels }) {
  return (
    <Suspense fallback={<Links search="" labels={labels} />}>
      <LanguageLinks labels={labels} />
    </Suspense>
  );
}

function LanguageLinks({ labels }: { labels: Labels }) {
  const search = useSearchParams().toString();
  return <Links search={search ? `?${search}` : ""} labels={labels} />;
}

function Links({ search, labels }: { search: string; labels: Labels }) {
  const { locale, t } = useI18n();
  const { path } = splitLocale(usePathname());

  return (
    <nav aria-label={t.nav.language} className="flex items-center text-xs font-semibold tracking-[0.12em]">
      {LOCALES.map((option, i) => {
        const current = option === locale;
        return (
          <span key={option} className="flex items-center">
            {i > 0 && <span aria-hidden className="text-ink/25">/</span>}
            <a
              href={`${localePath(option, path)}${search}`}
              hrefLang={option}
              lang={option}
              aria-current={current ? "true" : undefined}
              className={`px-1.5 py-2 transition-colors ${current ? "text-ink" : "text-ink/40 hover:text-ink/80"}`}
            >
              {labels[option]}
            </a>
          </span>
        );
      })}
    </nav>
  );
}
