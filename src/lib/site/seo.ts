import type { SeoSettings } from "./types";

/** Địa chỉ gốc của website, không có "/" cuối; ưu tiên cấu hình SEO rồi tới biến môi trường. */
export function siteOrigin(seo: SeoSettings) {
  const url = seo.siteUrl || process.env.BETTER_AUTH_URL || "http://localhost:3000";
  return url.replace(/\/+$/, "");
}
