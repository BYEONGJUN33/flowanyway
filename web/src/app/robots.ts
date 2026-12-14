import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

const AI_AND_SEARCH_BOTS = [
  "*",
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-Web",
  "anthropic-ai",
  "PerplexityBot",
  "Googlebot",
  "Google-Extended",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: AI_AND_SEARCH_BOTS.map((userAgent) => ({
      userAgent,
      allow: ["/", "/fixes/", "/llms.txt", "/llms-full.txt", "/pricing", "/docs"],
      disallow: [
        "/api/",
        "/auth/",
        "/dashboard",
        "/ko/dashboard",
        "/billing/",
        "/ko/billing/",
        "/login",
        "/ko/login",
      ],
    })),
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  };
}
