import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { AdminMobileBottom, AdminMobileTop } from "@/components/admin/admin-mobile-nav";
import { AdminLocaleProvider } from "@/components/admin/admin-locale";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { AdminSiteProvider } from "@/components/admin/admin-site";
import { AdminTopBar } from "@/components/admin/admin-topbar";
import { AdminUserProvider } from "@/components/admin/admin-user";
import { ConfirmHost } from "@/components/admin/confirm-dialog";
import { LoginForm } from "@/components/admin/auth/login-form";
import { PwaRegister } from "@/components/admin/pwa-register";
import { getAdminSession, toAdminUser } from "@/lib/admin/auth";
import { getAdminLocale } from "@/lib/admin/i18n/server";
import { getSiteContent } from "@/lib/site/store";
import { DEFAULT_LOGOS } from "@/lib/site/theme";
import { isStoredMediaUrl } from "@/lib/storage";
import { fontClassName, inter } from "../fonts";
import "../globals.css";

// Icon tab và icon màn hình chính (iOS) lấy ảnh quản trị tải lên ở "Cấu hình chung";
// chưa đặt thì dùng bộ icon mặc định trong /public/cms. Android lấy icon từ /cms/manifest.
export async function generateMetadata(): Promise<Metadata> {
  const { pwaIcon, adminName } = await getSiteContent("general");
  const icon = pwaIcon && isStoredMediaUrl(pwaIcon) ? pwaIcon : null;
  const name = `${adminName} CMS`;
  return {
    title: { default: name, template: `%s · ${name}` },
    applicationName: name,
    robots: { index: false, follow: false },
    manifest: "/cms/manifest",
    icons: {
      icon: icon
        ? [{ url: icon }]
        : [
            { url: "/cms/icon.svg", type: "image/svg+xml" },
            { url: "/cms/favicon-32.png", sizes: "32x32", type: "image/png" },
          ],
      apple: icon ? { url: icon } : { url: "/cms/apple-touch-icon.png", sizes: "180x180" },
    },
    appleWebApp: { capable: true, title: name, statusBarStyle: "default" },
    formatDetection: { telephone: false },
  };
}

// viewportFit "cover" để env(safe-area-inset-*) có giá trị khi chạy như ứng dụng trên iPhone
export const viewport: Viewport = {
  themeColor: "#ffffff",
  viewportFit: "cover",
};

// Root layout riêng, không nằm dưới `[lang]`: ngôn ngữ giao diện quản trị (vi/en) lấy từ cookie `admin_lang`.
// Phiên đăng nhập đọc từ cookie nên phải nằm trong Suspense (cacheComponents)
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <html lang="en" className={`${fontClassName} ${inter.variable}`}>
      <body className="admin-ui min-h-full flex flex-col bg-[#f1f1f1] font-sans">
        <PwaRegister />
        <Suspense fallback={<div className="min-h-screen flex-1 bg-[#f1f1f1]" />}>
          <AdminGate>{children}</AdminGate>
        </Suspense>
      </body>
    </html>
  );
}

async function AdminGate({ children }: { children: React.ReactNode }) {
  const [session, locale, general, ai] = await Promise.all([
    getAdminSession(),
    getAdminLocale(),
    getSiteContent("general"),
    getSiteContent("ai"),
  ]);
  const site = {
    name: general.adminName,
    logo: general.headerLogo || DEFAULT_LOGOS.header,
    timeZone: general.timeZone,
    coverStyle: ai.coverStyle,
    defaultCover: general.defaultCover,
  };
  return (
    <AdminLocaleProvider locale={locale}>
      <AdminSiteProvider site={site}>
        {session ? <AdminShell session={session}>{children}</AdminShell> : <LoginForm />}
      </AdminSiteProvider>
    </AdminLocaleProvider>
  );
}

function AdminShell({
  session,
  children,
}: {
  session: NonNullable<Awaited<ReturnType<typeof getAdminSession>>>;
  children: React.ReactNode;
}) {
  return (
    <AdminUserProvider user={toAdminUser(session)}>
      {/* Khung kiểu Shopify: thanh trên tối, menu xám, vùng nội dung bo góc trên trái */}
      <div className="flex min-h-screen flex-1 flex-col bg-[#ebebeb]">
        <AdminTopBar />
        <div className="flex flex-1">
          <AdminSidebar />
          <div className="flex min-w-0 flex-1 flex-col bg-[#f1f1f1] lg:rounded-tl-xl lg:shadow-[inset_1px_1px_0_rgba(0,0,0,0.06)]">
            <AdminMobileTop />
            <div className="mx-auto flex w-full max-w-[1360px] flex-1 flex-col lg:px-4 lg:pb-10">{children}</div>
            <AdminMobileBottom />
            <ConfirmHost />
          </div>
        </div>
      </div>
    </AdminUserProvider>
  );
}
