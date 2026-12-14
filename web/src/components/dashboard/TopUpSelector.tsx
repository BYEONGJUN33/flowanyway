"use client";

import { ArrowUpRight, Check } from "lucide-react";
import { useState } from "react";
import { buttonClass } from "@/components/ui/Button";
import { useT } from "@/i18n/client";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/cn";
import { formatPlanPrice, formatUsd } from "@/lib/format";
import type { PricingPlan } from "@/lib/types";

export function TopUpSelector({
  plans,
  currentBalanceUsd,
  locale,
}: {
  plans: PricingPlan[];
  currentBalanceUsd: number;
  locale: Locale;
}) {
  const t = useT().dashboard.topUp;
  const defaultId =
    plans.find((plan) => plan.recommended)?.id ?? plans[0]?.id ?? "builder";
  const [selectedId, setSelectedId] = useState(defaultId);

  const selected =
    plans.find((plan) => plan.id === selectedId) ?? plans[0];
  if (!selected) return null;

  const selectedPriceLabel = formatPlanPrice(selected.priceUsd);
  const currentLabel = formatUsd(currentBalanceUsd);
  const projectedLabel = formatUsd(currentBalanceUsd + selected.priceUsd);

  return (
    <div>
      <div
        role="radiogroup"
        aria-label={t.title}
        className="mt-3 grid grid-cols-1 gap-2.5 min-[500px]:grid-cols-3"
      >
        {plans.map((plan) => {
          const isSelected = plan.id === selected.id;
          const priceLabel = formatPlanPrice(plan.priceUsd);

          return (
            <button
              key={plan.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-label={t.option(priceLabel, plan.name, plan.headline)}
              onClick={() => setSelectedId(plan.id)}
              className={cn(
                "flex h-full w-full flex-col items-start rounded-lg border px-3.5 py-3 text-left transition-[background-color,border-color,box-shadow,transform] duration-150 ease-out active:scale-[0.98]",
                isSelected
                  ? "border-accent bg-accent/[0.07] ring-1 ring-accent/40"
                  : "border-line bg-canvas hover:border-line-strong hover:bg-raised/60",
              )}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span className="font-mono text-xl font-semibold tracking-[-0.03em] text-ink tabular-nums">
                  +{priceLabel}
                </span>
                <span
                  aria-hidden
                  className={cn(
                    "inline-flex size-4 shrink-0 items-center justify-center rounded-full border transition-colors",
                    isSelected
                      ? "border-accent bg-accent text-canvas"
                      : "border-line-strong bg-transparent",
                  )}
                >
                  {isSelected ? <Check className="size-3" strokeWidth={2.5} /> : null}
                </span>
              </div>

              <div className="mt-1.5 flex items-center gap-1.5">
                <span className="text-xs font-medium text-ink-2">
                  {plan.name}
                </span>
                {plan.recommended ? (
                  <span className="rounded bg-accent/15 px-1.5 py-0.5 text-[10px] font-medium text-accent">
                    {t.popular}
                  </span>
                ) : null}
              </div>

              <span className="mt-0.5 text-xs leading-4 text-ink-3">
                {plan.headline}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-col gap-3 border-t border-line-soft pt-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="font-mono text-xs text-ink-2 tabular-nums">
            {t.afterBalance(currentLabel, projectedLabel)}
          </p>
          <p className="text-xs leading-5 text-ink-3">
            {t.body} · {t.checkout}
          </p>
        </div>

        <a
          href={`/api/billing/checkout?plan=${selected.id}&locale=${locale}`}
          data-checkout-plan={selected.id}
          className={buttonClass({
            variant: "primary",
            size: "md",
            className: "w-full sm:w-auto",
          })}
        >
          <span>{t.cta(selectedPriceLabel)}</span>
          <ArrowUpRight className="size-4" aria-hidden />
        </a>
      </div>
    </div>
  );
}
