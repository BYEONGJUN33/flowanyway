import { FixExplorer } from "@/components/landing/FixExplorer";
import { FixSearchProvider } from "@/components/landing/FixSearchContext";
import { Hero } from "@/components/landing/Hero";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { Pricing } from "@/components/landing/Pricing";
import { Section } from "@/components/layout/Section";
import { dictionaries } from "@/i18n/dictionaries";
import { getLocale } from "@/i18n/server";
import { getFixes, getFrameworkFilters, getPlans } from "@/lib/data";
import { site } from "@/lib/site";

/** Preview 6 high-impact fixes (2x3 / 3x2 grid) on the landing page. */
const FIX_PREVIEW_COUNT = 6;

export default async function HomePage() {
  const locale = await getLocale();
  const t = dictionaries[locale];
  const [fixes, filters, plans] = await Promise.all([
    getFixes(),
    getFrameworkFilters(),
    getPlans(locale),
  ]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: site.name,
        url: site.url,
        description: t.meta.description,
      },
      {
        "@type": "SoftwareApplication",
        name: site.name,
        applicationCategory: "DeveloperApplication",
        operatingSystem: "Cross-platform (MCP / Node.js / HTTP 402)",
        url: site.url,
        description: t.meta.description,
        softwareHelp: `${site.url}/docs`,
        featureList: [
          `${fixes.length} compiler-verified bug fixes`,
          "Model Context Protocol (MCP) server via npx -y flowanyway-mcp",
          "Free error search and root-cause preview",
          "Credit restoration on failed patches",
          "HTTP 402 compatible pay-per-unlock API",
        ],
        offers: {
          "@type": "AggregateOffer",
          priceCurrency: "USD",
          lowPrice: "0.00",
          highPrice: "0.50",
          offerCount: fixes.length,
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <FixSearchProvider>
        <Hero fixes={fixes} />
        <Section id="fixes" title={t.fixes.title} description={t.fixes.description}>
          <FixExplorer fixes={fixes} filters={filters} limit={FIX_PREVIEW_COUNT} />
        </Section>
        <HowItWorks />
        <Pricing plans={plans} />
      </FixSearchProvider>
    </>
  );
}
