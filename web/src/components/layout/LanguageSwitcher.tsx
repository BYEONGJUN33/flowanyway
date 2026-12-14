"use client";

import { Check, ChevronDown, Globe } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useId, useRef, useState } from "react";
import { useLocale, useT } from "@/i18n/client";
import { localeNames, locales, localizeHref, stripLocale } from "@/i18n/config";
import { cn } from "@/lib/cn";

/** Where the list opens: below the header button, above the footer one. */
type Placement = "header" | "footer";

const listPosition: Record<Placement, string> = {
  header: "top-full right-0 mt-2",
  footer: "bottom-full left-0 mb-2 lg:right-0 lg:left-auto",
};

function LanguageMenu({
  path,
  placement,
  className,
}: {
  /** Current page without its language prefix, e.g. "/fixes/x". */
  path: string;
  placement: Placement;
  className?: string;
}) {
  const current = useLocale();
  const t = useT();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div
      ref={rootRef}
      className={cn("relative", className)}
      // Closes when keyboard focus leaves. A null target is a mouse click,
      // which the pointerdown listener above already handles.
      onBlur={(event) => {
        const next = event.relatedTarget;
        if (next && !event.currentTarget.contains(next)) setOpen(false);
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={`${t.common.language}: ${localeNames[current]}`}
        onClick={() => setOpen((value) => !value)}
        className={cn(
          "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg px-2.5 font-sans text-[13px] transition-colors duration-150 ease-out hover:bg-raised hover:text-ink",
          open ? "bg-raised text-ink" : "text-ink-2",
        )}
      >
        <Globe className="size-4" aria-hidden />
        {localeNames[current]}
        <ChevronDown
          aria-hidden
          className={cn(
            "size-3.5 text-ink-3 transition-transform duration-150 ease-out",
            open && "rotate-180",
          )}
        />
      </button>

      <ul
        id={listId}
        hidden={!open}
        className={cn(
          "absolute z-50 min-w-40 rounded-xl border border-line bg-raised p-1 font-sans",
          listPosition[placement],
        )}
      >
        {locales.map((locale) => {
          const selected = locale === current;
          return (
            <li key={locale}>
              <Link
                href={localizeHref(locale, path)}
                hrefLang={locale}
                lang={locale}
                aria-current={selected ? "true" : undefined}
                onClick={() => setOpen(false)}
                className={cn(
                  "flex h-10 items-center justify-between gap-4 rounded-lg px-3 text-sm transition-colors duration-100 ease-out hover:bg-line/70 hover:text-ink",
                  selected ? "text-ink" : "text-ink-2",
                )}
              >
                {localeNames[locale]}
                {selected ? (
                  <Check className="size-4 text-accent" aria-hidden />
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Reads the URL, so it sits in its own Suspense boundary (see below). */
function CurrentPageMenu(props: { placement: Placement; className?: string }) {
  // The pathname is "/en/..." while prerendering and "/..." in the browser
  // for the default language; stripping the language makes both agree.
  const path = stripLocale(usePathname());
  return <LanguageMenu path={path} {...props} />;
}

/**
 * Language picker. The button shows the language the page is in; the list
 * offers every language and keeps the visitor on the same page.
 *
 * On a URL that is not known at build time the pathname is only available at
 * request time, so until then the list points at each language's home page.
 */
export function LanguageSwitcher(props: {
  placement: Placement;
  className?: string;
}) {
  return (
    <Suspense fallback={<LanguageMenu path="/" {...props} />}>
      <CurrentPageMenu {...props} />
    </Suspense>
  );
}
