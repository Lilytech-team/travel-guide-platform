import type { Metadata } from "next";
import { lang } from "next/root-params";
import { getEnabledLocales, getSeoPages, getSiteContent } from "@/lib/site/store";
import { applyTexts, TEXT_DEFAULTS, TEXT_DEFAULTS_RU, textOverrides } from "@/lib/site/texts";
import { DEFAULT_LOCALE, isLocale, localePath, OG_LOCALE, type Locale } from "./config";
import { getDictionary } from "./dictionaries";

/** Ngôn ngữ của trang đang dựng; ngoài site công khai (quản trị) là tiếng Việt. */
export async function getLocale(): Promise<Locale> {
  const value = await lang();
  return isLocale(value) ? value : DEFAULT_LOCALE;
}

/** Từ điển của `locale` kèm chữ đã sửa ở "Chữ trên giao diện". */
export async function getTexts(locale: Locale) {
  return applyTexts(getDictionary(locale), await getTextOverrides(locale));
}

/** Những chữ quản trị đã sửa khác bản mặc định. */
export async function getTextOverrides(locale: Locale) {
  return textOverrides(await getSiteContent("texts", locale), locale === "ru" ? TEXT_DEFAULTS_RU : TEXT_DEFAULTS);
}

/** Ngôn ngữ, bản dịch và hàm tạo link theo ngôn ngữ cho Server Component. */
export async function getI18n() {
  const locale = await getLocale();
  return { locale, t: await getTexts(locale), href: (path: string) => localePath(locale, path) };
}

/**
 * Hoàn thiện metadata của trang `path` (không tiền tố ngôn ngữ): canonical, hreflang
 * sang các ngôn ngữ đang bật, rồi SEO riêng nhập ở "SEO từng trang" đè lên.
 * Trang tự đặt `alternates` (vd. bài chưa dịch) thì giữ nguyên.
 */
export async function pageMetadata(locale: Locale, path: string, base: Metadata = {}): Promise<Metadata> {
  const [locales, pages, seo] = await Promise.all([getEnabledLocales(), getSeoPages(), getSiteContent("seo", locale)]);
  const meta: Metadata = {
    ...base,
    alternates: base.alternates ?? {
      canonical: localePath(locale, path),
      languages:
        locales.length > 1
          ? { ...Object.fromEntries(locales.map((l) => [l, localePath(l, path)])), "x-default": path }
          : undefined,
    },
  };

  const custom = pages.find((page) => page.path === localePath(locale, path));
  if (!custom) return meta;
  if (custom.noindex) meta.robots = { index: false, follow: true };
  // Tiêu đề nhập tay là tiêu đề đầy đủ, không gắn thêm tên website
  if (custom.title) meta.title = { absolute: custom.title };
  if (custom.description) meta.description = custom.description;
  if (custom.title || custom.description || custom.image) {
    const image = custom.image || undefined;
    const inherited = seo.ogImage ? [seo.ogImage] : undefined;
    const og = base.openGraph;
    meta.openGraph = {
      ...(og ?? { type: "website", locale: OG_LOCALE[locale], images: inherited }),
      siteName: seo.siteName,
      title: custom.title || og?.title || (typeof base.title === "string" ? base.title : seo.title),
      description: custom.description || og?.description || base.description || seo.description,
      ...(image ? { images: [image] } : {}),
    } as Metadata["openGraph"];
    if (image) meta.twitter = { card: "summary_large_image", images: [image] };
  }
  return meta;
}
