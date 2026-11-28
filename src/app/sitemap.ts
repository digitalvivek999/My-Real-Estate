import type { MetadataRoute } from "next";
import { SEO_LANDING_SLUGS } from "@/lib/seo/landings";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://aashiyanax.in";

  const staticRoutes = [
    "",
    "/properties",
    "/home-loan",
    "/home-loan/apply",
    "/property-tools",
    "/pricing",
    "/blog",
    "/ai-studio",
  ];

  const allRoutes = [...staticRoutes, ...SEO_LANDING_SLUGS.map((s) => `/${s}`)];

  return allRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? "daily" : "weekly",
    priority: route === "" ? 1.0 : 0.8,
  }));
}
