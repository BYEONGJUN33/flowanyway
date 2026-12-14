"use client";

import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { SearchField } from "@/components/ui/SearchField";
import { LocaleLink, useT } from "@/i18n/client";
import { cn } from "@/lib/cn";
import { searchFixes } from "@/lib/search";
import type {
  FrameworkFilter,
  FrameworkFilterId,
  SolutionPreview,
} from "@/lib/types";
import { FixCard } from "./FixCard";
import { useFixSearch } from "./FixSearchContext";

/** Address of the full list with the current search carried over. */
function catalogHref(query: string, filter: FrameworkFilterId): string {
  const params = new URLSearchParams();
  if (query.trim()) params.set("q", query.trim());
  if (filter !== "all") params.set("framework", filter);
  const search = params.toString();
  return search ? `/fixes?${search}` : "/fixes";
}

/**
 * Free preview list with search and framework filters. The query comes from
 * FixSearchContext, which the landing page shares with the hero search box.
 *
 * With `limit` it shows only the first matches and links to the full list
 * on `/fixes`; without it, it is the full list.
 */
export function FixExplorer({
  fixes,
  filters,
  limit,
  initialFilter = "all",
}: {
  fixes: SolutionPreview[];
  filters: FrameworkFilter[];
  limit?: number;
  initialFilter?: FrameworkFilterId;
}) {
  const t = useT();
  const { query, setQuery } = useFixSearch();
  const [filter, setFilter] = useState<FrameworkFilterId>(initialFilter);
  const matches = searchFixes(fixes, query, filter);
  const visible = limit ? matches.slice(0, limit) : matches;

  function reset() {
    setQuery("");
    setFilter("all");
  }

  return (
    <div>
      <SearchField
        value={query}
        onValueChange={setQuery}
        aria-label={t.fixes.searchLabel}
        placeholder={t.fixes.placeholder}
      />

      <div
        role="group"
        aria-label={t.fixes.filterLabel}
        className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0"
      >
        {filters.map((item) => {
          const active = item.id === filter;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(item.id)}
              className={cn(
                "h-10 shrink-0 rounded-full border px-4 text-sm transition-[background-color,border-color,color,transform] duration-150 ease-out active:scale-[0.97] sm:h-9",
                active
                  ? "border-line-strong bg-raised text-ink"
                  : "border-line text-ink-2 hover:border-line-strong hover:text-ink",
              )}
            >
              {item.id === "all" ? t.fixes.filterAll : item.label}
            </button>
          );
        })}
      </div>

      <p role="status" className="mt-6 font-mono text-xs text-ink-3">
        {t.fixes.count(matches.length)}
      </p>

      {visible.length > 0 ? (
        <ul className="mt-3 grid gap-3.5 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">
          {visible.map((fix) => (
            <li key={fix.slug}>
              <FixCard fix={fix} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-3 rounded-xl border border-dashed border-line px-6 py-14 text-center">
          <p className="text-base font-medium">{t.fixes.emptyTitle}</p>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-ink-2">
            {t.fixes.emptyBody}
          </p>
          <Button onClick={reset} className="mt-6">
            {t.fixes.clear}
          </Button>
        </div>
      )}

      {limit && matches.length > visible.length ? (
        <LocaleLink
          href={catalogHref(query, filter)}
          className="mt-6 inline-flex h-10 items-center gap-1.5 text-sm text-accent hover:underline"
        >
          {t.fixes.viewAll(matches.length)}
          <ArrowRight className="size-4" aria-hidden />
        </LocaleLink>
      ) : null}
    </div>
  );
}
