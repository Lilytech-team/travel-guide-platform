import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // deploy/install.sh build bản gọn để giữ nhiều release trên server; Railway và `next start` dùng bản thường.
  output: process.env.NEXT_STANDALONE ? "standalone" : undefined,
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
  // Site bỏ tiếng Việt: đường dẫn cũ (/bai-viet, /vi/...) chuyển sang địa chỉ
  // tiếng Anh mới để giữ link đã chia sẻ.
  async redirects() {
    const legacy: [string, string][] = [
      ["bai-viet", "blog"],
      ["danh-muc", "category"],
      ["huong-dan-vien", "guides"],
      ["ho-so", "account"],
    ];
    return [
      ...legacy.flatMap(([from, to]) => [
        { source: `/${from}`, destination: `/${to}`, permanent: true },
        { source: `/${from}/:slug`, destination: `/${to}/:slug`, permanent: true },
        { source: `/en/${from}`, destination: `/${to}`, permanent: true },
        { source: `/en/${from}/:slug`, destination: `/${to}/:slug`, permanent: true },
      ]),
      { source: "/admin/chat-ai/huong-dan", destination: "/admin/chat-ai/instructions", permanent: true },
      { source: "/vi", destination: "/", permanent: true },
      { source: "/vi/:path*", destination: "/:path*", permanent: true },
      // Bản tiếng Nga đã thay bằng tiếng Serbia: link /ru cũ về trang tiếng Anh. Để tạm thời (307)
      // vì trình duyệt nhớ chuyển hướng vĩnh viễn, sau này mở lại /ru sẽ bị kẹt.
      { source: "/ru", destination: "/", permanent: false },
      { source: "/ru/:path*", destination: "/:path*", permanent: false },
      // Mỗi trang chỉ một địa chỉ: tiếng Anh dùng URL không tiền tố
      { source: "/en", destination: "/", permanent: true },
      { source: "/en/:path*", destination: "/:path*", permanent: true },
    ];
  },
  /*
   * Site công khai nằm dưới `app/[lang]`; URL không tiền tố là tiếng Anh nên
   * rewrite sang /en/... Làm ở đây thay vì proxy.ts: proxy đổi host 127.0.0.1
   * thành localhost nên rewrite bị coi là sang server khác khi chạy sau nginx.
   * Bỏ qua /sr, quản trị, API, file tải lên, file nội bộ và file tĩnh (có đuôi).
   */
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/", destination: "/en" },
        {
          source: "/:path((?!(?:en|sr|admin|api|uploads|cms|_next|_vercel)(?:/|$))(?!.*\\.[^/]+$).+)",
          destination: "/en/:path",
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
