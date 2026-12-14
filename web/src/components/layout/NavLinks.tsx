"use client";

import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { LocaleLink } from "@/i18n/client";
import { stripLocale } from "@/i18n/config";
import { cn } from "@/lib/cn";

interface Item {
  label: string;
  href: string;
}

function Links({ items, path }: { items: Item[]; path: string | null }) {
  return items.map((item) => {
    // "/fixes/some-fix" still belongs to the "Fixes" tab.
    const current =
      path !== null && (path === item.href || path.startsWith(`${item.href}/`));
    return (
      <LocaleLink
        key={item.href}
        href={item.href}
        aria-current={current ? "page" : undefined}
        className={cn(
          "whitespace-nowrap transition-colors duration-150 ease-out hover:text-ink",
          current ? "text-ink" : "text-ink-2",
        )}
      >
        {item.label}
      </LocaleLink>
    );
  });
}

function CurrentLinks({ items }: { items: Item[] }) {
  return <Links items={items} path={stripLocale(usePathname())} />;
}

/**
 * Header tabs, with the tab of the current page highlighted. The pathname is
 * not known while an unknown URL is prerendered, so until then no tab is
 * marked.
 */
export function NavLinks({ items }: { items: Item[] }) {
  return (
    <Suspense fallback={<Links items={items} path={null} />}>
      <CurrentLinks items={items} />
    </Suspense>
  );
}
