import type { MetadataRoute } from "next";
import { getFixes } from "@/lib/data";
import { site } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const fixes = await getFixes();
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${site.url}/`, lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: `${site.url}/fixes`, lastModified: now, changeFrequency: "daily", priority: 0.95 },
    { url: `${site.url}/docs`, lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: `${site.url}/pricing`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${site.url}/llms.txt`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${site.url}/llms-full.txt`, lastModified: now, changeFrequency: "daily", priority: 0.85 },
    { url: `${site.url}/terms`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: `${site.url}/privacy`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: `${site.url}/refund`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
  ];

  const fixRoutes: MetadataRoute.Sitemap = fixes.map((fix) => ({
    url: `${site.url}/fixes/${fix.slug}`,
    lastModified: new Date(fix.verifiedAt || now),
    changeFrequency: "weekly",
    priority: 0.9,
  }));

  return [...staticRoutes, ...fixRoutes];
}
