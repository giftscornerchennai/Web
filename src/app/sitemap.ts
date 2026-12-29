import type { MetadataRoute } from "next";
import { buildSitemapUrls } from "@/services/seo-sitemap.service";
import { warnSeoSiteUrlConfiguration } from "@/lib/seo/site-url";

/** Fetched at request time so a DB outage returns 500 instead of a stale/partial prerender. */
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  warnSeoSiteUrlConfiguration();
  const urls = await buildSitemapUrls();
  return urls.map((entry) => ({
    url: entry.url,
    lastModified: entry.lastModified,
    changeFrequency: entry.changeFrequency,
    priority: entry.priority,
  }));
}