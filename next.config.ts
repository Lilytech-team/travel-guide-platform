import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Có hai root layout (`[lang]` và `admin`) nên 404 chung nằm ở app/global-not-found.tsx
  experimental: { globalNotFound: true },
  // Icon admin là SVG trong /public; next/image chặn SVG qua trình tối ưu trừ khi bật cờ này.
  // Đây là SVG nội bộ tin cậy; CSP khoá script + tải về (attachment) để vô hiệu mã nhúng.
  images: {
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
  // Bài viết đã chuyển từ /blog sang /bai-viet, giữ link cũ và thứ hạng tìm kiếm
  async redirects() {
    return [
      { source: "/blog", destination: "/bai-viet", permanent: true },
      { source: "/blog/:slug", destination: "/bai-viet/:slug", permanent: true },
      // Mỗi trang chỉ một địa chỉ: tiếng Việt dùng URL không tiền tố
      { source: "/vi", destination: "/", permanent: true },
      { source: "/vi/:path*", destination: "/:path*", permanent: true },
    ];
  },
  /*
   * Site công khai nằm dưới `app/[lang]`; URL không tiền tố là tiếng Việt nên
   * rewrite sang /vi/... Làm ở đây thay vì proxy.ts: proxy đổi host 127.0.0.1
   * thành localhost nên rewrite bị coi là sang server khác khi chạy sau nginx.
   * Bỏ qua /en, quản trị, API, file tải lên, file nội bộ và file tĩnh (có đuôi).
   */
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/", destination: "/vi" },
        {
          source: "/:path((?!(?:en|vi|admin|api|uploads|cms|_next|_vercel)(?:/|$))(?!.*\\.[^/]+$).+)",
          destination: "/vi/:path",
        },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  turbopack: {
    // Gốc project luôn là thư mục chứa file này, kể cả khi thư mục cha có
    // package-lock.json khác (VPS khách) — tránh Turbopack quét nhầm thư mục cha.
    root: path.join(__dirname),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
