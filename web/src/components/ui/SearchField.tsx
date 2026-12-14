"use client";

import { Search, X } from "lucide-react";
import type { ComponentProps } from "react";
import { useT } from "@/i18n/client";
import { cn } from "@/lib/cn";

/** Monospace search input with a leading icon and a clear button. */
export function SearchField({
  value,
  onValueChange,
  className,
  ...props
}: Omit<ComponentProps<"input">, "value" | "onChange" | "type"> & {
  value: string;
  onValueChange: (value: string) => void;
}) {
  const t = useT();
  return (
    <div className={cn("relative", className)}>
      <Search
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-3"
      />
      <input
        type="text"
        inputMode="search"
        enterKeyHint="search"
        autoComplete="off"
        spellCheck={false}
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        className="h-12 w-full rounded-lg border border-line bg-surface pr-12 pl-10 font-mono text-sm text-ink transition-colors duration-150 ease-out placeholder:text-ink-3 hover:border-line-strong focus:border-accent focus:outline-none"
        {...props}
      />
      {value ? (
        <button
          type="button"
          onClick={() => onValueChange("")}
          aria-label={t.common.clearSearch}
          className="absolute top-1/2 right-1.5 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-md text-ink-3 hover:bg-raised hover:text-ink"
        >
          <X className="size-4" aria-hidden />
        </button>
      ) : null}
    </div>
  );
}
