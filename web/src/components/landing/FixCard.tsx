import { BadgeCheck } from "lucide-react";
import { cardClass } from "@/components/ui/Card";
import { LocaleLink, useT } from "@/i18n/client";
import { cn } from "@/lib/cn";
import { formatUsd } from "@/lib/format";
import { site } from "@/lib/site";
import type { SolutionPreview } from "@/lib/types";

export function FixCard({ fix }: { fix: SolutionPreview }) {
  const t = useT();
  return (
    <LocaleLink
      href={`/fixes/${fix.slug}`}
      className={cn(
        cardClass,
        "group flex h-full flex-col p-4 sm:p-5 transition-[border-color,background-color] duration-150 ease-out hover:border-line-strong hover:bg-raised/60",
      )}
    >
      <div className="flex items-center justify-between gap-3 font-mono text-xs">
        <span className="truncate text-ink-3">
          {fix.frameworkLabel} · {fix.version}
        </span>
        <span
          className="flex shrink-0 items-center gap-1 text-accent"
          title={t.fixes.scoreTitle}
        >
          <BadgeCheck className="size-3.5" aria-hidden />
          <span className="sr-only">{t.fixes.scoreLabel} </span>
          {fix.auditScore}/100
        </span>
      </div>

      <h3 className="mt-2.5 line-clamp-2 text-sm leading-5 font-medium text-ink group-hover:text-accent transition-colors">
        {fix.title}
      </h3>

      <p className="mt-2.5 line-clamp-2 flex-1 rounded-md border border-line-soft bg-canvas px-2.5 py-2 font-mono text-xs leading-5 break-words text-ink-2">
        {fix.errorMessage}
      </p>

      <div className="mt-4 flex items-center justify-between border-t border-line-soft pt-3 text-xs">
        <span className="text-ink-2">
          {t.fixes.saves(formatUsd(fix.estimatedSavingsUsd))}
        </span>
        <span className="font-mono font-medium text-ink tabular-nums">
          {site.betaFreeMode ? t.fixes.betaFreeTag : formatUsd(fix.priceUsd)}
        </span>
      </div>
    </LocaleLink>
  );
}
