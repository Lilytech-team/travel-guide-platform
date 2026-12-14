import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { AdminMobileBottom, AdminMobileTop } from "@/components/admin/admin-mobile-nav";
import { AdminLocaleProvider } from "@/components/admin/admin-locale";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { AdminUserProvider } from "@/components/admin/admin-user";
import { ConfirmHost } from "@/components/admin/confirm-dialog";
import { LoginForm } from "@/components/admin/auth/login-form";
import { PwaRegister } from "@/components/admin/pwa-register";
import { getAdminSession, toAdminUser } from "@/lib/admin/auth";
import { getAdminLocale } from "@/lib/admin/i18n/server";
import { getSiteContent } from "@/lib/site/store";
import { isStoredMediaUrl } from "@/lib/storage";
import { fontClassName } from "../fonts";
import "../globals.css";

// Icon tab và icon màn hình chính (iOS) lấy ảnh quản trị tải lên ở "Cấu hình chung";
// chưa đặt thì dùng bộ icon mặc định trong /public/cms. Android lấy icon từ /cms/manifest.
export async function generateMetadata(): Promise<Metadata> {
  const { pwaIcon } = await getSiteContent("general");
  const icon = pwaIcon && isStoredMediaUrl(pwaIcon) ? pwaIcon : null;
  return {
    title: { default: "Siberia Guide CMS", template: "%s · Siberia Guide CMS" },
    applicationName: "Siberia Guide CMS",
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
    appleWebApp: { capable: true, title: "Siberia Guide CMS", statusBarStyle: "default" },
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
    <html lang="vi" className={fontClassName}>
      <body className="min-h-full flex flex-col font-sans">
        <PwaRegister />
        <Suspense fallback={<div className="min-h-screen flex-1 bg-[#f7f7f7]" />}>
          <AdminGate>{children}</AdminGate>
        </Suspense>
      </body>
    </html>
  );
}

async function AdminGate({ children }: { children: React.ReactNode }) {
  const [session, locale] = await Promise.all([getAdminSession(), getAdminLocale()]);
  return (
    <AdminLocaleProvider locale={locale}>
      {session ? <AdminShell session={session}>{children}</AdminShell> : <LoginForm />}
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
      <div className="flex min-h-screen flex-1 bg-[#f7f7f7] lg:pr-4">
        <AdminSidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <AdminMobileTop />
          {children}
          <AdminMobileBottom />
          <ConfirmHost />
        </div>
      </div>
    </AdminUserProvider>
  );
}
