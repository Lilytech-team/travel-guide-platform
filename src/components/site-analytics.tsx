"use client";

import { usePathname } from "next/navigation";
import Script from "next/script";

type SiteAnalyticsProps = { gaId: string; gtmId: string };

/**
 * Gắn Google Analytics 4 và/hoặc Google Tag Manager lên trang công khai. Mã
 * đã được API kiểm tra đúng dạng G-XXXX / GTM-XXXX nên chèn thẳng vào script.
 * Trang quản trị không gắn để không tính lượt xem của nhân sự.
 */
export function SiteAnalytics({ gaId, gtmId }: SiteAnalyticsProps) {
  const pathname = usePathname();
  if (pathname.startsWith("/admin") || /^\/(?:sr\/)?preview(?:\/|$)/.test(pathname)) return null;

  return (
    <>
      {gaId && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}');`}
          </Script>
        </>
      )}
      {gtmId && (
        <Script id="gtm" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtmId}');`}
        </Script>
      )}
    </>
  );
}
