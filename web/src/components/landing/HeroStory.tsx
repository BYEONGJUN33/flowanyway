"use client";

import { ArrowRight, BadgeCheck, Check, GitFork, RotateCcw, Terminal, X } from "lucide-react";
import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { LocaleLink, useT } from "@/i18n/client";
import { cn } from "@/lib/cn";
import { formatUsd } from "@/lib/format";
import { searchFixes } from "@/lib/search";
import { site } from "@/lib/site";
import type { Framework, SolutionPreview } from "@/lib/types";
import { useFixSearch } from "./FixSearchContext";
import { heroExamples } from "./hero-examples";

const terminal: Record<Framework, { command: string; success: string }> = {
  nextjs: { command: "next build", success: "Compiled successfully in 1 turn" },
  supabase: { command: "supabase auth / query", success: "Session & RLS verified" },
  tailwind: { command: "npm run build", success: "CSS bundle built cleanly" },
  payments: { command: "POST /api/webhooks", success: "200 OK · Signature valid" },
  mcp: { command: "claude mcp list", success: "Connected · JSON-RPC clean" },
  orm: { command: "npm run dev", success: "Pooler query succeeded" },
  auth: { command: "middleware auth check", success: "Edge runtime passed" },
  runtime: { command: "tsc --noEmit", success: "0 errors · Build passed" },
};

const MIN_QUERY = 3;

/**
 * Redesigned Split-Path Agent Comparison Card:
 * Replaces fragile stick-lines with a crisp terminal trigger + clean two-path fork
 * comparing burning quota in retry loops vs. 1-turn MCP verified resolution.
 */
export function HeroStory({ fixes }: { fixes: SolutionPreview[] }) {
  const t = useT().story;
  const { query, setQuery } = useFixSearch();

  const tabs = heroExamples.flatMap((example) => {
    const fix = searchFixes(fixes, example)[0];
    return fix ? [{ example, fix }] : [];
  });

  const [shownSlug, setShownSlug] = useState(
    tabs[0]?.fix.slug ?? fixes[0]?.slug,
  );
  const [replayTick, setReplayTick] = useState(0);

  const match =
    query.trim().length >= MIN_QUERY ? searchFixes(fixes, query)[0] : undefined;
  if (match && match.slug !== shownSlug) setShownSlug(match.slug);

  const fix = fixes.find((item) => item.slug === shownSlug) ?? fixes[0];
  if (!fix) return null;

  const { command, success } = terminal[fix.framework];

  return (
    <Card role="group" aria-label={t.cardLabel} className="overflow-hidden">
      {/* Top window bar with live framework tabs */}
      <div className="flex h-11 items-center justify-between gap-2 border-b border-line bg-canvas/60 px-3 font-mono text-xs">
        <div
          role="group"
          aria-label={t.scenarioLabel}
          className="flex min-w-0 items-center gap-1 overflow-x-auto [scrollbar-width:none]"
        >
          {tabs.map((tab) => {
            const current = tab.fix.slug === fix.slug;
            return (
              <button
                key={tab.fix.slug}
                type="button"
                aria-pressed={current}
                onClick={() => setQuery(tab.example)}
                className={cn(
                  "h-7 shrink-0 rounded-md px-2.5 transition-colors duration-150",
                  current
                    ? "bg-raised text-ink ring-1 ring-line-strong"
                    : "text-ink-3 hover:text-ink-2",
                )}
              >
                {tab.fix.frameworkLabel.split("+")[0]?.trim()}
              </button>
            );
          })}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="hidden items-center gap-1.5 text-ink-3 sm:inline-flex">
            <Terminal className="size-3.5" aria-hidden />
            {t.example}
          </span>
          <button
            type="button"
            onClick={() => setReplayTick((n) => n + 1)}
            aria-label={t.replay}
            title={t.replay}
            className="inline-flex h-7 items-center gap-1 rounded-md border border-line bg-surface px-2 text-[11px] text-ink-2 transition-colors hover:border-line-strong hover:text-ink"
          >
            <RotateCcw className="size-3" aria-hidden />
            <span className="hidden sm:inline">{t.replay}</span>
          </button>
        </div>
      </div>

      <div key={`${fix.slug}-${replayTick}`} className="space-y-2.5 p-4 sm:p-5">
        {/* Common Trigger: Agent hits real error */}
        <div className="rounded-lg border border-line bg-canvas p-3.5 font-mono text-xs">
          <div className="flex items-center justify-between gap-2 text-ink-3">
            <span>$ {command}</span>
            <span className="rounded border border-danger/30 bg-danger/10 px-1.5 py-0.5 text-[11px] text-danger">
              {t.hit}
            </span>
          </div>
          <p className="mt-2 flex items-start gap-2 leading-5 text-ink" lang="en">
            <X className="mt-0.5 size-3.5 shrink-0 text-danger" aria-hidden />
            <span className="line-clamp-2 break-words">{fix.errorMessage}</span>
          </p>
        </div>

        {/* Visual Y-branch Fork Connector */}
        <div className="flex flex-col items-center">
          <div className="hidden h-2.5 w-px bg-line-strong sm:block" aria-hidden />
          <div className="inline-flex items-center gap-1.5 rounded-full border border-line bg-canvas px-3 py-1 font-mono text-[11px] text-ink-2">
            <GitFork className="size-3.5 text-accent" aria-hidden />
            {t.forkLabel}
          </div>
          <div className="hidden h-2 w-px bg-line-strong sm:block" aria-hidden />
          <div className="hidden w-full grid-cols-2 sm:grid" aria-hidden>
            <div className="flex justify-end">
              <div className="h-3.5 w-1/2 rounded-tl-md border-t border-l border-danger/45" />
            </div>
            <div className="flex justify-start">
              <div className="h-3.5 w-1/2 rounded-tr-md border-t border-r border-accent/60" />
            </div>
          </div>
        </div>

        {/* Path A vs Path B Side-by-Side Comparison */}
        <div className="grid gap-3 sm:grid-cols-2">
          {/* Path A: Without FlowAnyway */}
          <section className="flex flex-col justify-between rounded-lg border border-danger/40 bg-danger/[0.045] p-3.5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-medium text-ink">
                  {t.without.title}
                </h3>
                <span className="font-mono text-[11px] text-danger">
                  {t.without.badge}
                </span>
              </div>
              <ul className="mt-3 space-y-1.5 font-mono text-xs text-ink-2">
                {[1, 2, 3].map((n, index) => (
                  <li
                    key={n}
                    style={{ animationDelay: `${180 + index * 300}ms` }}
                    className="animate-fork-step flex items-center justify-between gap-2"
                  >
                    <span className="flex items-center gap-1.5">
                      <X className="size-3.5 shrink-0 text-danger" aria-hidden />
                      {t.without.attempt(n)}
                    </span>
                    <span className="text-[11px] text-danger/85">{t.without.same}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div
              style={{ animationDelay: "1050ms" }}
              className="animate-fork-step mt-3.5 flex items-baseline justify-between border-t border-danger/25 pt-2.5 text-xs"
            >
              <span className="text-ink-2">{t.without.costLabel}</span>
              <span className="rounded bg-danger/15 px-1.5 py-0.5 font-mono text-sm font-semibold text-danger tabular-nums">
                ~{formatUsd(fix.estimatedSavingsUsd)}
              </span>
            </div>
          </section>

          {/* Path B: With FlowAnyway MCP */}
          <section
            style={{ animationDelay: "1420ms" }}
            className="animate-fork-win flex flex-col justify-between rounded-lg border border-accent/65 bg-accent/[0.06] p-3.5 shadow-[0_0_28px_-12px_rgba(110,182,255,0.45)]"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-medium text-accent">
                  {t.with.title}
                </h3>
                <span className="inline-flex items-center gap-1 font-mono text-[11px] text-accent">
                  <BadgeCheck className="size-3.5" aria-hidden />
                  1 turn
                </span>
              </div>

              <ol className="mt-3 space-y-2 text-xs">
                <li className="flex items-start justify-between gap-2">
                  <span className="text-ink-2">{t.with.find}</span>
                  <span className="shrink-0 font-mono text-[11px] text-ink-3">
                    {t.with.findDetail(fix.auditScore, fix.tsCompiled)}
                  </span>
                </li>
                <li className="flex items-center gap-1.5 font-mono text-ink">
                  <Check className="size-3.5 shrink-0 text-accent" aria-hidden />
                  <span className="truncate">{success}</span>
                </li>
              </ol>
            </div>

            <div className="mt-3.5 flex items-baseline justify-between border-t border-line-soft pt-2.5 text-xs">
              <span className="text-ink-3">{t.with.costLabel}</span>
              <span className="font-mono text-sm font-semibold text-accent tabular-nums">
                {site.betaFreeMode ? "$0 (Beta)" : formatUsd(fix.priceUsd)}
              </span>
            </div>
          </section>
        </div>
      </div>

      {/* Footer link to real preview page */}
      <div className="flex min-h-11 items-center justify-between gap-3 border-t border-line bg-canvas/40 px-4 text-xs sm:px-5">
        <span className="truncate text-ink-3">{fix.title}</span>
        <LocaleLink
          href={`/fixes/${fix.slug}`}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 font-medium text-accent hover:underline"
        >
          {t.preview}
          <ArrowRight className="size-3.5" aria-hidden />
        </LocaleLink>
      </div>
    </Card>
  );
}
