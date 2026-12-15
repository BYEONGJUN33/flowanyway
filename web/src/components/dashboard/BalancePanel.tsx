import { Card } from "@/components/ui/Card";
import { dictionaries } from "@/i18n/dictionaries";
import { getLocale } from "@/i18n/server";
import {
  formatDuration,
  formatPercent,
  formatUsd,
} from "@/lib/format";
import { site } from "@/lib/site";
import type { PricingPlan, UserDashboardMock } from "@/lib/types";
import { TopUpSelector } from "./TopUpSelector";

export async function BalancePanel({
  data,
  plans,
}: {
  data: UserDashboardMock;
  plans: PricingPlan[];
}) {
  const locale = await getLocale();
  const t = dictionaries[locale].dashboard;
  const paid = plans.filter((plan) => plan.priceUsd > 0);
  const secondary = [
    {
      label: t.stats.saved,
      value: `~${formatUsd(data.savedUsd)}`,
      detail: t.stats.savedDetail(formatDuration(data.savedMinutes, locale)),
    },
    {
      label: t.stats.success,
      value: formatPercent(data.successRate),
      detail: t.stats.successDetail(data.successWindow),
    },
  ];

  const showTrialSummary =
    !site.betaFreeMode &&
    data.creditBalanceUsd < 0.05 &&
    (data.resolvedFixesCount ?? 0) > 0;

  return (
    <div className="space-y-4">
      {showTrialSummary ? (
        <Card className="border-accent/50 bg-raised/40 p-4 sm:p-5">
          <p className="text-sm font-medium text-ink">
            {t.trialSummaryTitle(
              data.resolvedFixesCount ?? 1,
              formatUsd(data.savedUsd),
            )}
          </p>
          <p className="mt-1 text-xs leading-5 text-pretty text-ink-2">
            {t.trialSummaryBody(formatDuration(data.savedMinutes, locale))}
          </p>
        </Card>
      ) : null}

      <div className="grid gap-4 xl:grid-cols-3">
      <Card className="grid sm:grid-cols-[auto_minmax(0,1fr)] xl:col-span-2">
        <dl className="p-5 whitespace-nowrap sm:p-6 sm:min-w-56">
          <dt className="text-sm text-ink-2">{t.stats.credits}</dt>
          <dd className="mt-3 font-mono text-4xl tracking-[-0.04em] tabular-nums sm:text-5xl">
            {site.betaFreeMode
              ? t.topUp.betaBalanceValue
              : formatUsd(data.creditBalanceUsd)}
          </dd>
          <dd className="mt-3 text-sm text-ink-3">
            {site.betaFreeMode
              ? t.topUp.betaBalanceDetail
              : t.stats.creditsDetail(data.planName, data.unlocksLeft)}
          </dd>
        </dl>

        <div className="border-t border-line p-5 sm:border-t-0 sm:border-l sm:p-6">
          {site.betaFreeMode ? (
            <div className="flex h-full flex-col justify-between gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-medium">{t.topUp.betaPausedTitle}</h3>
                <span className="rounded-full border border-accent/40 bg-accent/10 px-2.5 py-0.5 font-mono text-[11px] text-accent">
                  {t.topUp.betaPausedBadge}
                </span>
              </div>
              <p className="whitespace-pre-line text-sm leading-6 text-pretty text-ink-2">
                {t.topUp.betaPausedBody}
              </p>
              <p className="text-xs leading-5 text-ink-3">
                {t.topUp.body}
              </p>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-medium">{t.topUp.title}</h3>
                <span className="rounded-full border border-line bg-canvas px-2.5 py-0.5 text-[11px] text-ink-3">
                  {t.topUp.badge}
                </span>
              </div>
              <TopUpSelector
                plans={paid}
                currentBalanceUsd={data.creditBalanceUsd}
                locale={locale}
              />
            </>
          )}
        </div>
      </Card>

      <Card>
        <dl className="grid h-full divide-y divide-line sm:grid-cols-2 sm:divide-x sm:divide-y-0 xl:grid-cols-1 xl:divide-x-0 xl:divide-y">
          {secondary.map((stat) => (
            <div
              key={stat.label}
              className="flex flex-1 flex-col justify-center px-5 py-4 sm:px-6"
            >
              <dt className="text-sm text-ink-2">{stat.label}</dt>
              <dd className="mt-1.5 font-mono text-2xl tracking-[-0.03em] tabular-nums">
                {stat.value}
              </dd>
              <dd className="mt-1 text-xs text-ink-3">{stat.detail}</dd>
            </div>
          ))}
        </dl>
      </Card>
      </div>
    </div>
  );
}
