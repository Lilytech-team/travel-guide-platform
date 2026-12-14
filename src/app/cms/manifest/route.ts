import { getSiteContent } from "@/lib/site/store";
import { isStoredMediaUrl } from "@/lib/storage";

// Manifest PWA của trang quản trị. Trước đây là file tĩnh public/cms/manifest.webmanifest;
// chuyển sang route để lấy icon do quản trị tải lên ở "Cấu hình chung". Chưa đặt thì dùng
// bộ icon mặc định trong /public/cms. Phục vụ tại /cms/manifest (xem admin/layout.tsx).

const MIME: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  avif: "image/avif",
  gif: "image/gif",
};

function iconType(url: string): string | undefined {
  const ext = url.split("?")[0].split(".").pop()?.toLowerCase();
  return ext ? MIME[ext] : undefined;
}

const DEFAULT_ICONS = [
  { src: "/cms/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
  { src: "/cms/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
  { src: "/cms/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
];

export async function GET() {
  const { pwaIcon } = await getSiteContent("general");
  const custom = pwaIcon && isStoredMediaUrl(pwaIcon) ? pwaIcon : null;
  const type = custom ? iconType(custom) : undefined;
  const icons = custom
    ? [
        { src: custom, sizes: "any", purpose: "any", ...(type ? { type } : {}) },
        { src: custom, sizes: "512x512", purpose: "maskable", ...(type ? { type } : {}) },
      ]
    : DEFAULT_ICONS;

  const manifest = {
    id: "/admin",
    name: "Siberia Guide CMS",
    short_name: "Siberia Guide CMS",
    description: "Trang quản trị nội dung Siberia Guide",
    lang: "vi",
    start_url: "/admin",
    scope: "/admin",
    display: "standalone",
    orientation: "portrait",
    background_color: "#f7f7f7",
    theme_color: "#ffffff",
    icons,
  };

  return new Response(JSON.stringify(manifest), {
    headers: {
      "Content-Type": "application/manifest+json",
      // Để icon mới có hiệu lực sau khi lưu; trình duyệt vẫn kiểm tra lại mỗi lần.
      "Cache-Control": "public, max-age=0, must-revalidate",
    },
  });
}
