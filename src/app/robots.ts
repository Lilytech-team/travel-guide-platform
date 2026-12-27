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
      disallow: ["/admin", "/api/", "/preview", "/account", "/sr/preview", "/sr/account"],
    },
    sitemap: `${origin}/sitemap.xml`,
    host: origin,
  };
}
