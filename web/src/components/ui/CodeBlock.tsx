import { cn } from "@/lib/cn";

/** Plain monospace block. Scrolls horizontally instead of breaking the layout. */
export function CodeBlock({
  code,
  className,
}: {
  code: string;
  className?: string;
}) {
  return (
    <pre
      tabIndex={0}
      className={cn(
        "overflow-x-auto font-mono text-[13px] leading-6 text-ink-2",
        className,
      )}
    >
      <code>{code}</code>
    </pre>
  );
}
