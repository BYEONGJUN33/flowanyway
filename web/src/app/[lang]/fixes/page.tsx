import type { Metadata } from "next";
import { FixCatalog } from "@/components/landing/FixCatalog";
import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { getLocale, getT } from "@/i18n/server";
import { getFixes, getFrameworkFilters } from "@/lib/data";
import { site } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const [locale, t] = await Promise.all([getLocale(), getT()]);
  const canonical =
    locale === "en" ? `${site.url}/fixes` : `${site.url}/${locale}/fixes`;

  return {
    title: t.meta.fixes,
    description: t.fixes.description.replace(/\n/g, " "),
    alternates: { canonical },
  };
}

/** Every fix, free to browse: the error, the root cause and the audit score. */
export default async function FixesPage() {
  const [t, fixes, filters] = await Promise.all([
    getT(),
    getFixes(),
    getFrameworkFilters(),
  ]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: t.fixes.title,
    description: t.fixes.description.replace(/\n/g, " "),
    url: `${site.url}/fixes`,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: fixes.length,
      itemListElement: fixes.slice(0, 25).map((fix, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: fix.title,
        url: `${site.url}/fixes/${fix.slug}`,
      })),
    },
  };

  return (
    <Container className="py-8 sm:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <PageHeader title={t.fixes.title} description={t.fixes.description} />
      <div className="mt-6 sm:mt-10">
        <FixCatalog fixes={fixes} filters={filters} />
      </div>
    </Container>
  );
}
