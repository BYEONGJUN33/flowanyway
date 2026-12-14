import type { NextConfig } from "next";
import { defaultLocale, locales } from "./src/i18n/config";

/** Path prefixes & root metadata files that must NEVER be rewritten to /[lang]. */
const reserved = [
  ...locales,
  "_next",
  "api",
  "auth",
  "llms\\.txt",
  "llms-full\\.txt",
  "sitemap\\.xml",
  "robots\\.txt",
  "google[a-z0-9]+\\.html",
  "icon\\.svg",
  "favicon\\.ico",
].join("|");

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    root: import.meta.dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },

  /**
   * Every localized UI page lives under `app/[lang]`. The default language is
   * served without a prefix, while backend `/api/*`, `/auth/*`, and root GEO
   * files (`/llms.txt`, `/sitemap.xml`, `/robots.txt`) bypass the rewrite.
   */
  async rewrites() {
    return [
      { source: "/", destination: `/${defaultLocale}` },
      {
        source: `/:first((?!(?:${reserved})(?:/|$))[^/]+)/:rest*`,
        destination: `/${defaultLocale}/:first/:rest*`,
      },
    ];
  },

  /** The prefixed form of the default language is not a second copy of the site. */
  async redirects() {
    return [
      { source: `/${defaultLocale}`, destination: "/", permanent: true },
      {
        source: `/${defaultLocale}/:path*`,
        destination: "/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
