import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ErrorBox } from "@/components/fix/ErrorBox";
import { FixHeader } from "@/components/fix/FixHeader";
import { LockedDiff } from "@/components/fix/LockedDiff";
import { RootCause } from "@/components/fix/RootCause";
import { UnlockCard } from "@/components/fix/UnlockCard";
import { Container } from "@/components/layout/Container";
import { Card } from "@/components/ui/Card";
import { getLocale, getT } from "@/i18n/server";
import { getFixBySlug, getFixes } from "@/lib/data";
import { buildPublicDiagnosticTeaser } from "@/lib/preview-guard";
import { site } from "@/lib/site";

type Props = PageProps<"/[lang]/fixes/[slug]">;

export async function generateStaticParams() {
  const fixes = await getFixes();
  return fixes.map((fix) => ({ slug: fix.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const locale = await getLocale();
  const fix = await getFixBySlug(slug);
  if (!fix) return { title: (await getT()).meta.fixNotFound };

  const canonicalUrl = `${site.url}/fixes/${fix.slug}`;
  const teaser = buildPublicDiagnosticTeaser(fix);
  return {
    title: `${fix.title} (${fix.frameworkLabel} ${fix.version})`,
    description: `${fix.errorMessage.slice(0, 120)} - ${teaser.slice(0, 180)}`,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${fix.title} · ${site.name}`,
      description: teaser.slice(0, 200),
      url: locale === "en" ? canonicalUrl : `${site.url}/${locale}/fixes/${fix.slug}`,
      type: "article",
      siteName: site.name,
    },
  };
}

export default function FixPage({ params }: Props) {
  return (
    <Container className="py-8 sm:py-14">
      <Suspense fallback={<FixSkeleton />}>
        <FixContent params={params} />
      </Suspense>
    </Container>
  );
}

async function FixContent({ params }: Pick<Props, "params">) {
  const { slug } = await params;
  const fix = await getFixBySlug(slug);
  if (!fix) notFound();

  const canonicalUrl = `${site.url}/fixes/${fix.slug}`;
  const diagnosticTeaser = buildPublicDiagnosticTeaser(fix);

  // Schema.org TechArticle + FAQPage JSON-LD for GEO (ChatGPT, Claude, Perplexity, Google)
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TechArticle",
        headline: fix.title,
        description: diagnosticTeaser,
        dateModified: fix.verifiedAt,
        url: canonicalUrl,
        author: {
          "@type": "Organization",
          name: site.name,
          url: site.url,
        },
        about: {
          "@type": "SoftwareApplication",
          name: `${fix.frameworkLabel} (${fix.version})`,
          applicationCategory: "DeveloperApplication",
        },
        keywords: [fix.frameworkLabel, fix.version, ...fix.tags].join(", "),
      },
      {
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: `What causes "${fix.errorMessage}" in ${fix.frameworkLabel} (${fix.version})?`,
            acceptedAnswer: {
              "@type": "Answer",
              text: `${diagnosticTeaser} Verified (${fix.auditScore}/100) code diff is delivered via the FlowAnyway MCP server (${site.installCommand}).`,
            },
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        // Safe server-serialized JSON-LD escaping '<' to prevent script tag breakout
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <FixHeader fix={fix} />

      <div className="mt-6 grid gap-8 sm:mt-10 xl:grid-cols-[minmax(0,1fr)_336px] xl:gap-10">
        <div className="min-w-0 space-y-8 sm:space-y-10">
          <ErrorBox message={fix.errorMessage} />
          <RootCause summary={diagnosticTeaser} />
          <LockedDiff stats={fix.diffStats} />
        </div>
        <aside className="xl:sticky xl:top-22 xl:self-start">
          <UnlockCard fix={fix} />
        </aside>
      </div>
    </>
  );
}

async function FixSkeleton() {
  const t = await getT();
  return (
    <div aria-busy="true" aria-label={t.fix.loading}>
      <div className="h-4 w-32 rounded bg-surface" />
      <div className="mt-4 h-10 w-full max-w-xl rounded-lg bg-surface" />
      <div className="mt-6 h-7 w-72 max-w-full rounded-full bg-surface" />
      <div className="mt-6 grid gap-8 sm:mt-10 xl:grid-cols-[minmax(0,1fr)_336px] xl:gap-10">
        <div className="space-y-8">
          <Card className="h-28" />
          <Card className="h-80" />
        </div>
        <Card className="h-80" />
      </div>
    </div>
  );
}
