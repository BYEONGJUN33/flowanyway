import { ChevronDown } from "lucide-react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { type ReactNode, Suspense } from "react";
import { BalancePanel } from "@/components/dashboard/BalancePanel";
import { ConnectPanel } from "@/components/dashboard/ConnectPanel";
import { UsageHistory } from "@/components/dashboard/UsageHistory";
import { Container } from "@/components/layout/Container";
import { Card } from "@/components/ui/Card";
import { localizeHref } from "@/i18n/config";
import { dictionaries } from "@/i18n/dictionaries";
import { getLocale, getT } from "@/i18n/server";
import { getAuthenticatedDashboard, getPlans } from "@/lib/data";
import { signInHref } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t.meta.dashboard, robots: { index: false } };
}

export default function DashboardPage() {
  return (
    <Container className="py-8 sm:py-14">
      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardContent />
      </Suspense>
    </Container>
  );
}

function Group({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      className="mt-10 first-of-type:mt-8 sm:mt-12 sm:first-of-type:mt-10"
    >
      <h2 id={id} className="text-lg font-medium tracking-[-0.01em]">
        {title}
      </h2>
      <div className="mt-3 grid gap-4 sm:mt-4">{children}</div>
    </section>
  );
}

async function DashboardContent() {
  const locale = await getLocale();
  const [authData, plans] = await Promise.all([
    getAuthenticatedDashboard(),
    getPlans(locale),
  ]);

  if (!authData) {
    redirect(localizeHref(locale, signInHref));
  }

  const { dashboard: data, usage } = authData;
  const t = dictionaries[locale].dashboard;
  const isConnected = Boolean(data.hasApiKey);

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
          {t.title}
        </h1>
        <span className="rounded-full border border-line bg-surface px-3 py-1 font-mono text-xs text-ink-2">
          @{data.user.githubLogin}
        </span>
      </header>

      {isConnected ? (
        <>
          <Group id="balance-heading" title={t.sections.balance}>
            <BalancePanel data={data} plans={plans} />
            <UsageHistory entries={usage} />
          </Group>

          <details className="group mt-10 rounded-xl border border-line bg-surface">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 text-sm font-medium text-ink select-none [&::-webkit-details-marker]:hidden">
              <span>{t.connectCollapsedSummary}</span>
              <ChevronDown
                className="size-4 text-ink-3 transition-transform duration-150 group-open:rotate-180"
                aria-hidden
              />
            </summary>
            <div className="border-t border-line p-4 sm:p-5">
              <ConnectPanel maskedKey={data.apiKeyMasked} />
            </div>
          </details>
        </>
      ) : (
        <>
          <Group id="connect-heading" title={t.sections.connect}>
            <ConnectPanel maskedKey={data.apiKeyMasked} />
          </Group>

          <Group id="balance-heading" title={t.sections.balance}>
            <BalancePanel data={data} plans={plans} />
            <UsageHistory entries={usage} />
          </Group>
        </>
      )}
    </>
  );
}

async function DashboardSkeleton() {
  const t = await getT();
  return (
    <div aria-busy="true" aria-label={t.dashboard.loading}>
      <div className="h-10 w-48 rounded-lg bg-surface" />
      <div className="mt-10 h-7 w-24 rounded-lg bg-surface" />
      <Card className="mt-4 h-72" />
      <div className="mt-8 grid gap-4 xl:grid-cols-3">
        <Card className="h-48 xl:col-span-2" />
        <Card className="h-48" />
      </div>
    </div>
  );
}
