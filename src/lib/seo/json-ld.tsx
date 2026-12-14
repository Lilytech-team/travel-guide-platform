import { localePath, LOCALE_TAG, type Locale } from "@/lib/i18n/config";

type Thing = Record<string, unknown>;

/**
 * Dữ liệu có cấu trúc (schema.org) cho Google. Escape "<" để nội dung do
 * người viết nhập (tiêu đề, mô tả) không đóng được thẻ <script>.
 */
export function JsonLd({ data }: { data: Thing | Thing[] }) {
  const json = JSON.stringify(Array.isArray(data) ? { "@context": "https://schema.org", "@graph": data } : { "@context": "https://schema.org", ...data });
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json.replace(/</g, "\\u003c") }} />;
}

/** URL tuyệt đối của `path` (không tiền tố ngôn ngữ) ở `locale`. */
export const absoluteUrl = (origin: string, locale: Locale, path: string) => `${origin}${localePath(locale, path)}`;

/** Ảnh tương đối ("/uploads/…") thành URL tuyệt đối; ảnh R2 đã tuyệt đối thì giữ nguyên. */
export const absoluteImage = (origin: string, src: string) => (/^https?:\/\//.test(src) ? src : `${origin}${src}`);

/** BreadcrumbList từ các mục [tên, path]; mục cuối là trang hiện tại. */
export function breadcrumbLd(origin: string, locale: Locale, items: [name: string, path: string][]): Thing {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, path], i) => ({
      "@type": "ListItem",
      position: i + 1,
      name,
      item: absoluteUrl(origin, locale, path),
    })),
  };
}

export const inLanguage = (locale: Locale) => LOCALE_TAG[locale];
