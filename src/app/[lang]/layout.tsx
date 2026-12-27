import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { I18nProvider } from "@/components/i18n-provider";
import { SiteAnalytics } from "@/components/site-analytics";
import { MobileBottomNav } from "@/components/mobile-bottom-nav";
import { SiteBrandProvider } from "@/components/site-brand";
import { HTML_LANG, isLocale, LOCALES, OG_LOCALE } from "@/lib/i18n/config";
import { getLocale, getTextOverrides } from "@/lib/i18n/server";
import { siteOrigin } from "@/lib/site/seo";
import { getEnabledLocales, getSiteContent } from "@/lib/site/store";
import { siteThemeStyle } from "@/lib/site/theme";
import { fontClassName, inter, playfair } from "../fonts";
import "../globals.css";

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

// Thẻ SEO mặc định lấy từ trang quản trị "Quản lý SEO"; trang con chỉ đặt phần đầu tiêu đề
export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const [seo, { favicon }, locales] = await Promise.all([
    getSiteContent("seo", locale),
    getSiteContent("general"),
    getEnabledLocales(),
  ]);
  const keywords = seo.keywords
    .split(",")
    .map((keyword) => keyword.trim())
    .filter(Boolean);
  const images = seo.ogImage ? [seo.ogImage] : undefined;

  return {
    metadataBase: new URL(siteOrigin(seo)),
    title: { default: seo.title, template: `%s | ${seo.siteName}` },
    description: seo.description,
    keywords: keywords.length > 0 ? keywords : undefined,
    applicationName: seo.siteName,
    openGraph: {
      type: "website",
      locale: OG_LOCALE[locale],
      alternateLocale: locales.filter((l) => l !== locale).map((l) => OG_LOCALE[l]),
      siteName: seo.siteName,
      title: seo.title,
      description: seo.description,
      images,
    },
    twitter: { card: images ? "summary_large_image" : "summary", images },
    // Không đặt favicon trong src/app: file ở đó luôn đè lên ảnh chọn trong trang quản trị
    icons: favicon ? { icon: favicon, apple: favicon } : { icon: "/favicon.ico" },
    robots: seo.allowIndexing ? { index: true, follow: true } : { index: false, follow: false },
    verification: {
      google: seo.googleVerification || undefined,
      other: seo.bingVerification ? { "msvalidate.01": seo.bingVerification } : undefined,
    },
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  // Màu và logo chọn ở "Cấu hình chung", tên thương hiệu ở "Thương hiệu và footer"
  // Tên và icon menu dưới cùng (mobile) ở "Menu dưới cùng (mobile)"
  const [general, { brandName }, mobileNav, texts] = await Promise.all([
    getSiteContent("general"),
    getSiteContent("footer", lang),
    getSiteContent("mobileNav", lang),
    getTextOverrides(lang),
  ]);
  // Tắt tiếng Serbia ở "Cấu hình chung" thì mọi URL /sr trả về 404
  if (lang === "sr" && !general.serbianEnabled) notFound();

  return (
    <html lang={HTML_LANG[lang]} className={`${fontClassName} ${inter.variable} ${playfair.variable}`} style={siteThemeStyle(general)}>
      <body className="site-ui min-h-full flex flex-col bg-surface font-sans text-ink">
        <I18nProvider locale={lang} texts={texts}>
          <SiteBrandProvider brand={{ chatLogo: general.chatLogo, brandName, loginImage: general.loginImage, timeZone: general.timeZone }}>
            {children}
          </SiteBrandProvider>
          {/* Chừa chỗ cho thanh điều hướng nổi, tránh che footer trên mobile */}
          <div aria-hidden="true" className="h-24 shrink-0 md:hidden" />
          <MobileBottomNav settings={mobileNav} />
        </I18nProvider>
        <Suspense fallback={null}>
          <Analytics />
        </Suspense>
      </body>
    </html>
  );
}

async function Analytics() {
  const { gaId, gtmId } = await getSiteContent("seo", await getLocale());
  if (!gaId && !gtmId) return null;
  return <SiteAnalytics gaId={gaId} gtmId={gtmId} />;
}
