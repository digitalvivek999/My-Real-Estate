import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://aashiyanax.in";

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/properties", "/home-loan", "/property-tools", "/blog"],
        disallow: ["/admin", "/dsa-admin", "/dashboard", "/api/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: siteConfig.brandName ? baseUrl : undefined,
  };
}
