import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { McpConfigTabs } from "@/components/dashboard/McpConfigTabs";
import { InstallSnippet } from "@/components/landing/InstallSnippet";
import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { LocaleLink } from "@/i18n/client";
import { getLocale, getT } from "@/i18n/server";
import { mcpClients } from "@/lib/mcp-config";
import { site } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const [locale, t] = await Promise.all([getLocale(), getT()]);
  const canonical =
    locale === "en" ? `${site.url}/docs` : `${site.url}/${locale}/docs`;

  return {
    title: t.meta.docs,
    description: t.docs.lead.replace(/\n/g, " "),
    alternates: { canonical },
  };
}

/**
 * Setup guide for connecting FlowAnyway MCP to AI coding agents.
 */
export default async function DocsPage() {
  const all = await getT();
  const t = all.docs;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: `${site.name}: ${t.title}`,
    description: t.introBody.replace(/\n/g, " "),
    step: t.steps.map((step, index) => ({
      "@type": "HowToStep",
      position: index + 1,
      name: step.title,
      text: step.body.replace(/\n/g, " "),
    })),
  };

  // What each setup step shows under its text, in the order of `docs.steps`.
  const extras: ReactNode[] = [
    <ButtonLink key="key" href="/dashboard" className="mt-5">
      {t.openDashboard}
    </ButtonLink>,
    <div key="server" className="mt-5 space-y-4">
      <InstallSnippet
        command={site.installCommand}
        copyLabel={all.hero.copyInstall}
        className="w-full sm:w-fit"
      />
      <McpConfigTabs
        clients={mcpClients}
        apiKey="faw_live_your_key"
        showHeader={false}
      />
    </div>,
    null,
  ];

  return (
    <Container className="py-8 sm:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <PageHeader title={t.title} description={t.lead} />

      <Card className="mt-6 max-w-3xl p-5 sm:mt-8 sm:p-6">
        <h2 className="text-base font-medium text-ink">{t.introTitle}</h2>
        <p className="mt-2 whitespace-pre-line text-sm leading-6 text-pretty text-ink-2">
          {t.introBody}
        </p>
      </Card>

      <section aria-labelledby="setup-heading" className="mt-8 sm:mt-14">
        <h2
          id="setup-heading"
          className="text-xl font-semibold tracking-[-0.02em]"
        >
          {t.setupTitle}
        </h2>
        <ol className="mt-6 border-t border-line-soft">
          {t.steps.map((step, index) => (
            <li
              key={step.title}
              className="grid gap-x-8 gap-y-3 border-b border-line-soft py-6 sm:py-8 md:grid-cols-[4rem_minmax(0,1fr)]"
            >
              <span className="font-mono text-xs leading-6 text-accent">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div className="min-w-0 max-w-2xl">
                <h3 className="text-base leading-6 font-medium">
                  {step.title}
                </h3>
                <p className="mt-2 whitespace-pre-line text-sm leading-6 text-pretty text-ink-2">{step.body}</p>
                {extras[index]}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="agent-heading" className="mt-12 sm:mt-20">
        <h2
          id="agent-heading"
          className="text-xl font-semibold tracking-[-0.02em]"
        >
          {t.agentTitle}
        </h2>
        <p className="mt-2 max-w-2xl whitespace-pre-line text-sm leading-6 text-pretty text-ink-2">
          {t.agentLead}
        </p>
        <ul className="mt-4 grid gap-3 sm:mt-6 sm:gap-4 md:grid-cols-3">
          {t.actions.map((action) => (
            <li key={action.name}>
              <Card className="flex h-full flex-col p-4 sm:p-5">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-base font-medium">{action.name}</h3>
                  <Badge>{action.cost}</Badge>
                </div>
                <p className="mt-3 whitespace-pre-line text-sm leading-6 text-pretty text-ink-2">
                  {action.body}
                </p>
              </Card>
            </li>
          ))}
        </ul>
        <LocaleLink
          href="/pricing"
          className="mt-6 inline-flex h-10 items-center gap-1.5 text-sm text-accent hover:underline"
        >
          {t.pricingLink}
          <ArrowRight className="size-4" aria-hidden />
        </LocaleLink>
      </section>
    </Container>
  );
}
