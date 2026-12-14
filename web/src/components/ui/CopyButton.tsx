"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useT } from "@/i18n/client";
import { cn } from "@/lib/cn";

/** Fallback for contexts where the async Clipboard API is unavailable or denied. */
function legacyCopy(value: string): boolean {
  const field = document.createElement("textarea");
  field.value = value;
  field.setAttribute("readonly", "");
  field.style.position = "fixed";
  field.style.opacity = "0";
  document.body.appendChild(field);
  field.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  field.remove();
  return ok;
}

export function CopyButton({
  value,
  label,
  className,
}: {
  /** Text written to the clipboard. */
  value: string;
  /** Accessible name, e.g. "Copy install command". */
  label?: string;
  className?: string;
}) {
  const t = useT();
  const name = label ?? t.common.copy;
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  async function copy() {
    let ok = false;
    try {
      await navigator.clipboard.writeText(value);
      ok = true;
    } catch {
      ok = legacyCopy(value);
    }
    if (!ok) return;
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1600);
  }

  return (
    <>
      <button
        type="button"
        onClick={copy}
        aria-label={name}
        title={name}
        className={cn(
          "inline-flex size-9 shrink-0 items-center justify-center rounded-md transition-[background-color,color,transform] duration-150 ease-out hover:bg-raised active:scale-[0.94]",
          copied ? "text-accent" : "text-ink-3 hover:text-ink",
          className,
        )}
      >
        {copied ? (
          <Check className="size-4" aria-hidden />
        ) : (
          <Copy className="size-4" aria-hidden />
        )}
      </button>
      <span className="sr-only" role="status">
        {copied ? t.common.copied : ""}
      </span>
    </>
  );
}
