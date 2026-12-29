import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo/site-url";

/**
 * Public catalogue paths stay crawlable (including ?page= on /shop and /category/*).
 * Search/sort variants use HTML noindex, not robots Disallow, so Google can see directives.
 * Next.js static assets under /_next/ are not listed here (allowed by default).
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin",
          "/admin/",
          "/api/",
          "/auth/",
          "/login",
          "/cart",
          "/checkout",
          "/catalog",
        ],
      },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
    host: absoluteUrl("/"),
  };
}