import { ArrowRight, Check, RotateCcw, Search } from "lucide-react";
import type { ReactNode } from "react";
import { Section } from "@/components/layout/Section";
import { Card } from "@/components/ui/Card";
import type { Dictionary } from "@/i18n/dictionaries";
import { getT } from "@/i18n/server";

type VisualCopy = Dictionary["how"]["visual"];

function SearchVisual({ t }: { t: VisualCopy }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 rounded-md border border-line bg-canvas px-3 py-2 font-mono text-xs text-ink-2">
        <Search className="size-3.5 shrink-0 text-ink-3" aria-hidden />
        <span className="truncate">Hydration failed because the…</span>
      </div>
      <div className="flex items-center justify-between px-1 font-mono text-xs">
        <span className="text-ink-3">{t.freePreview}</span>
        <span className="text-accent">{t.oneMatch}</span>
      </div>
    </div>
  );
}

function UnlockVisual({ t }: { t: VisualCopy }) {
  const lines: Array<{ sign: "-" | "+"; width: string }> = [
    { sign: "-", width: "w-7/12" },
    { sign: "+", width: "w-9/12" },
    { sign: "+", width: "w-5/12" },
  ];
  return (
    <div className="space-y-2">
      <div className="space-y-2 rounded-md border border-line bg-canvas px-3 py-2.5">
        {lines.map((line, index) => (
          <div key={index} className="flex items-center gap-2 font-mono text-xs">
            <span
              className={line.sign === "+" ? "text-accent" : "text-ink-3"}
              aria-hidden
            >
              {line.sign}
            </span>
            <span
              className={`h-1.5 rounded-sm ${line.width} ${
                line.sign === "+" ? "bg-accent/35" : "bg-line-strong"
              }`}
            />
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between px-1 font-mono text-xs">
        <span className="text-ink-3">{t.verifiedDiff}</span>
        <span className="text-ink">$0.05</span>
      </div>
    </div>
  );
}

function OutcomeVisual({ t }: { t: VisualCopy }) {
  return (
    <div className="space-y-2 font-mono text-xs">
      <div className="flex items-center justify-between gap-2 rounded-md border border-accent/40 bg-canvas px-3 py-2">
        <span className="flex items-center gap-2 text-ink">
          <Check className="size-3.5 text-accent" aria-hidden />
          {t.worked}
        </span>
        <span className="text-accent">{t.saved}</span>
      </div>
      <div className="flex items-center justify-between gap-2 rounded-md border border-line bg-canvas px-3 py-2">
        <span className="flex items-center gap-2 text-ink-2">
          <RotateCcw className="size-3.5 text-ink-3" aria-hidden />
          {t.failed}
        </span>
        <span className="text-ink-2">{t.refund}</span>
      </div>
    </div>
  );
}

export async function HowItWorks() {
  const t = (await getT()).how;
  // One visual per step, in the order of `how.steps` in the dictionaries.
  const visuals: ReactNode[] = [
    <SearchVisual key="search" t={t.visual} />,
    <UnlockVisual key="unlock" t={t.visual} />,
    <OutcomeVisual key="outcome" t={t.visual} />,
  ];
  const steps = t.steps.map((step, index) => ({
    ...step,
    visual: visuals[index],
  }));

  return (
    <Section
      id="how-it-works"
      title={t.title}
      description={t.description}
      more={{ label: t.more, href: "/docs" }}
    >
      <ol className="grid gap-3 sm:gap-4 lg:grid-cols-3 lg:gap-0">
        {steps.map((step, index) => (
          <li key={step.title} className="relative flex lg:pr-10 lg:last:pr-0">
            <Card className="flex w-full flex-col p-4 sm:p-5">
              <span className="font-mono text-xs text-accent">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div className="mt-4 min-h-[5.5rem]">{step.visual}</div>
              <h3 className="mt-5 text-base leading-6 font-medium tracking-[-0.01em]">
                {step.title}
              </h3>
              <p className="mt-2 whitespace-pre-line text-sm leading-6 text-pretty text-ink-2">{step.body}</p>
            </Card>
            {index < steps.length - 1 ? (
              <ArrowRight
                aria-hidden
                className="absolute top-1/2 right-3 hidden size-4 -translate-y-1/2 text-ink-3 lg:block"
              />
            ) : null}
          </li>
        ))}
      </ol>
    </Section>
  );
}
