import { Check } from "lucide-react";
import { Section } from "@/components/layout/Section";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { getT } from "@/i18n/server";
import { cn } from "@/lib/cn";
import { formatPlanPrice } from "@/lib/format";
import { signInHref } from "@/lib/site";
import type { PricingPlan } from "@/lib/types";

/**
 * One card per plan, side by side: name, price, what the plan gives, then
 * what every plan includes, with the button pinned to the bottom so the
 * four line up. Shared by the landing-page section and the pricing page;
 * `heading` is the level of the plan names under whatever heading sits above.
 */
export async function PlanCards({
  plans,
  heading: Heading = "h3",
}: {
  plans: PricingPlan[];
  heading?: "h2" | "h3";
}) {
  const t = (await getT()).pricing;

  return (
    <ul className="grid gap-3.5 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
      {plans.map((plan) => {
        const free = plan.priceUsd === 0;
        const rows = [
          { text: plan.headline, strong: true },
          { text: plan.note, strong: false },
          ...t.included.map((text) => ({ text, strong: false })),
        ];
        return (
          <li key={plan.id}>
            <Card
              className={cn(
                "flex h-full flex-col p-4 sm:p-5",
                plan.recommended && "border-accent/60",
              )}
            >
              <div className="flex min-h-6 items-center justify-between gap-3">
                <Heading className="text-sm font-medium">{plan.name}</Heading>
                {plan.recommended ? (
                  <span className="rounded-full border border-accent/40 px-2 py-0.5 font-mono text-xs text-accent">
                    {t.recommended}
                  </span>
                ) : null}
              </div>

              <p className="mt-5 flex items-baseline gap-2">
                <span className="font-mono text-4xl tracking-[-0.04em] tabular-nums">
                  {formatPlanPrice(plan.priceUsd)}
                </span>
                {free ? null : (
                  <span className="text-sm text-ink-3">{t.paidUnit}</span>
                )}
              </p>

              <ul className="mt-6 flex-1 space-y-3 border-t border-line-soft pt-5">
                {rows.map((row) => (
                  <li key={row.text} className="flex gap-2.5 text-sm leading-5">
                    <Check
                      className="mt-0.5 size-4 shrink-0 text-accent"
                      strokeWidth={1.75}
                      aria-hidden
                    />
                    <span className={row.strong ? "text-ink" : "text-ink-2"}>
                      {row.text}
                    </span>
                  </li>
                ))}
              </ul>

              <ButtonLink
                href={signInHref}
                variant={plan.recommended ? "primary" : "secondary"}
                className="mt-6 w-full"
              >
                {free ? t.startFree : t.get(plan.name)}
              </ButtonLink>
            </Card>
          </li>
        );
      })}
    </ul>
  );
}

/** The pricing band on the landing page. */
export async function Pricing({ plans }: { plans: PricingPlan[] }) {
  const t = (await getT()).pricing;
  return (
    <Section
      id="pricing"
      title={t.title}
      description={t.description}
      more={{ label: t.more, href: "/pricing" }}
    >
      <PlanCards plans={plans} />
    </Section>
  );
}
