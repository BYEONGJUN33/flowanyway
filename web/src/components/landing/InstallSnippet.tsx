import { CopyButton } from "@/components/ui/CopyButton";
import { cn } from "@/lib/cn";

/** One-line shell command with a copy button. */
export function InstallSnippet({
  command,
  copyLabel,
  className,
}: {
  command: string;
  /** Accessible name of the copy button. */
  copyLabel: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex h-10 shrink-0 items-center gap-3 rounded-lg border border-line bg-surface pr-0.5 pl-3.5 font-mono text-[13px]",
        className,
      )}
    >
      <span aria-hidden className="text-ink-3 select-none">
        $
      </span>
      <code className="flex-1 whitespace-nowrap">{command}</code>
      <CopyButton value={command} label={copyLabel} />
    </div>
  );
}
