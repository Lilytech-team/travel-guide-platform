import type { MetadataRoute } from "next";
import { siteOrigin } from "@/lib/site/seo";
import { getSiteContent } from "@/lib/site/store";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const seo = await getSiteContent("seo");
  const origin = siteOrigin(seo);
  if (!seo.allowIndexing) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api/", "/xem-truoc", "/ho-so", "/en/xem-truoc", "/en/ho-so"],
    },
    sitemap: `${origin}/sitemap.xml`,
    host: origin,
  };
}
