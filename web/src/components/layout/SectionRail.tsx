"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";

export interface RailItem {
  /** `id` of the section element on the page. */
  id: string;
  label: string;
}

/**
 * Section shortcuts pinned to the left edge of a long page: one dot per
 * section, the current one filled in. Shown only where the page has a free
 * margin beside the content (wide screens); labels appear on hover, and stay
 * visible once the margin is wide enough to hold them.
 */
export function SectionRail({
  label,
  items,
}: {
  label: string;
  items: RailItem[];
}) {
  const [active, setActive] = useState(items[0]?.id);
  const ids = items.map((item) => item.id).join(",");

  useEffect(() => {
    // A zero-height line a little above the middle of the screen: whichever
    // section crosses it is the current one.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: "-45% 0px -55% 0px" },
    );
    for (const id of ids.split(",")) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [ids]);

  return (
    <nav
      aria-label={label}
      className="group fixed top-1/2 left-5 z-30 hidden -translate-y-1/2 xl:block"
    >
      <ul>
        {items.map((item) => {
          const current = item.id === active;
          return (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                aria-current={current ? "location" : undefined}
                className="flex h-8 items-center gap-3 rounded-md pr-2 text-xs"
              >
                <span
                  aria-hidden
                  className="flex size-3 items-center justify-center"
                >
                  <span
                    className={cn(
                      "rounded-full transition-[width,height,background-color] duration-200 ease-out",
                      current
                        ? "size-2.5 bg-ink"
                        : "size-1.5 bg-line-strong group-hover:bg-ink-3",
                    )}
                  />
                </span>
                <span
                  className={cn(
                    "rounded bg-canvas px-1.5 py-0.5 whitespace-nowrap opacity-0 transition-opacity duration-150 ease-out group-focus-within:opacity-100 group-hover:opacity-100 min-[1440px]:opacity-100",
                    current ? "text-ink" : "text-ink-3 hover:text-ink",
                  )}
                >
                  {item.label}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
