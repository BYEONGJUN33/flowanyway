"use client";

import { ArrowDown, BadgeCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { type KeyboardEvent, useId, useRef, useState } from "react";
import { SearchField } from "@/components/ui/SearchField";
import { LocaleLink, useLocale, useT } from "@/i18n/client";
import { localizeHref } from "@/i18n/config";
import { cn } from "@/lib/cn";
import { formatUsd } from "@/lib/format";
import { searchFixes } from "@/lib/search";
import type { SolutionPreview } from "@/lib/types";
import { useFixSearch } from "./FixSearchContext";
import { heroExamples } from "./hero-examples";

const MAX_RESULTS = 4;

/**
 * Hero search: paste an error, see matching verified fixes right away.
 * A combobox over the same query the fix list below uses.
 */
export function HeroSearch({ fixes }: { fixes: SolutionPreview[] }) {
  const t = useT();
  const locale = useLocale();
  const { query, setQuery } = useFixSearch();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const listId = useId();

  const hasQuery = query.trim().length > 0;
  const matches = hasQuery ? searchFixes(fixes, query) : [];
  const shown = matches.slice(0, MAX_RESULTS);
  const expanded = open && hasQuery;
  const optionId = (index: number) => `${listId}-option-${index}`;

  function changeQuery(next: string) {
    setQuery(next);
    setActive(-1);
    setOpen(true);
  }

  /** Jump to the full list below, which already shows the same query. */
  function showAll() {
    setOpen(false);
    document.getElementById("fixes")?.scrollIntoView();
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      if (shown.length === 0) return;
      event.preventDefault();
      setOpen(true);
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive((index) => {
        if (index === -1) return step === 1 ? 0 : shown.length - 1;
        return (index + step + shown.length) % shown.length;
      });
    } else if (event.key === "Enter") {
      if (!hasQuery) return;
      event.preventDefault();
      const fix = expanded ? shown[active] : undefined;
      if (fix) {
        setOpen(false);
        router.push(localizeHref(locale, `/fixes/${fix.slug}`));
      } else {
        showAll();
      }
    } else if (event.key === "Escape" && expanded) {
      event.preventDefault();
      setOpen(false);
      setActive(-1);
    }
  }

  return (
    <div>
      <div
        className="relative"
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            setOpen(false);
          }
        }}
      >
        <SearchField
          ref={inputRef}
          value={query}
          onValueChange={changeQuery}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          role="combobox"
          aria-expanded={expanded}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={
            expanded && active >= 0 ? optionId(active) : undefined
          }
          aria-label={t.heroSearch.label}
          placeholder={t.heroSearch.placeholder}
        />

        <div
          id={listId}
          hidden={!expanded}
          className="absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-xl border border-line bg-raised"
        >
          {shown.length > 0 ? (
            <>
              <ul role="listbox" aria-label={t.heroSearch.listLabel}>
                {shown.map((fix, index) => (
                  <li
                    key={fix.slug}
                    id={optionId(index)}
                    role="option"
                    aria-selected={index === active}
                  >
                    <LocaleLink
                      href={`/fixes/${fix.slug}`}
                      tabIndex={-1}
                      onClick={() => setOpen(false)}
                      // Move, not enter: a list that opens under a resting
                      // cursor must not pick an option by itself.
                      onMouseMove={() => {
                        if (active !== index) setActive(index);
                      }}
                      className={cn(
                        "flex items-center gap-4 border-b border-line px-4 py-3 transition-colors duration-100 ease-out",
                        index === active && "bg-line/70",
                      )}
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-mono text-xs text-ink-3">
                          {fix.frameworkLabel} {fix.version}
                        </span>
                        <span className="mt-0.5 block truncate font-mono text-[13px] text-ink">
                          {fix.errorMessage}
                        </span>
                      </span>
                      <span className="flex shrink-0 flex-col items-end gap-0.5 font-mono text-xs">
                        <span className="flex items-center gap-1 text-accent">
                          <BadgeCheck className="size-3.5" aria-hidden />
                          {fix.auditScore}/100
                        </span>
                        <span className="text-ink tabular-nums">
                          {formatUsd(fix.priceUsd)}
                        </span>
                      </span>
                    </LocaleLink>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={showAll}
                className="flex h-11 w-full items-center justify-between px-4 text-left font-mono text-xs text-ink-2 transition-colors duration-100 ease-out hover:bg-line/70 hover:text-ink"
              >
                <span>{t.heroSearch.summary(matches.length)}</span>
                <span className="flex items-center gap-1.5">
                  {t.heroSearch.showInList}
                  <ArrowDown className="size-3.5" aria-hidden />
                </span>
              </button>
            </>
          ) : (
            <p className="px-4 py-4 text-sm leading-6 text-ink-2">
              {t.heroSearch.noMatch}
            </p>
          )}
        </div>
        <p role="status" className="sr-only">
          {expanded ? t.heroSearch.found(matches.length) : ""}
        </p>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
        <span className="text-ink-3">{t.heroSearch.tryLabel}</span>
        {heroExamples.map((example) => (
          <button
            key={example}
            type="button"
            onClick={() => {
              changeQuery(example);
              inputRef.current?.focus();
            }}
            className="h-9 rounded-full border border-line px-3 font-mono text-ink-2 transition-[border-color,color,transform] duration-150 ease-out hover:border-line-strong hover:text-ink active:scale-[0.97] sm:h-8"
          >
            {example}
          </button>
        ))}
      </div>
    </div>
  );
}
