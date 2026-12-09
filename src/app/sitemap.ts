import type { MetadataRoute } from "next";
import { buildSitemapUrls } from "@/services/seo-sitemap.service";
import { warnSeoSiteUrlConfiguration } from "@/lib/seo/site-url";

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