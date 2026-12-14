"use client";

import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { LocaleLink, useT } from "@/i18n/client";
import { AuthLink } from "./AuthLink";

export function MobileNav({
  items,
}: {
  items: Array<{ label: string; href: string }>;
}) {
  const t = useT();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const close = () => setOpen(false);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-nav"
        aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
        onClick={() => setOpen((value) => !value)}
        className="inline-flex size-10 items-center justify-center rounded-lg text-ink-2 transition-colors duration-150 ease-out hover:bg-raised hover:text-ink"
      >
        {open ? (
          <X className="size-5" aria-hidden />
        ) : (
          <Menu className="size-5" aria-hidden />
        )}
      </button>
      {open ? (
        <div
          id="mobile-nav"
          className="absolute inset-x-0 top-14 border-b border-line bg-canvas px-4 pt-2 pb-5"
        >
          <nav aria-label={t.nav.mobileLabel} className="flex flex-col">
            {items.map((item) => (
              <LocaleLink
                key={item.href}
                href={item.href}
                onClick={close}
                className="flex h-12 items-center border-b border-line-soft text-base text-ink-2 hover:text-ink"
              >
                {item.label}
              </LocaleLink>
            ))}
          </nav>
          <AuthLink variant="menu" onNavigate={close} />
        </div>
      ) : null}
    </div>
  );
}
