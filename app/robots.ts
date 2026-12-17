import type { MetadataRoute } from "next";

import { getSiteUrl } from "@/src/lib/seo/site-url";

export default function robots(): MetadataRoute.Robots {
  const base = getSiteUrl();

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/account/",
        "/api/",
        "/reports/",
        "/scan/",
        "/checkout/",
        "/auth/",
        "/login",
        "/signup",
        "/design-preview",
      ],
    },
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}