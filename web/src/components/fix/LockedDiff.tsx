import { Lock } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { getT } from "@/i18n/server";
import type { SolutionPreview } from "@/lib/types";

type Kind = "context" | "add" | "del";

/**
 * Placeholder rows. This component never receives real code: blurring a real
 * diff would still ship it to the browser, where anyone could read it. The
 * unlocked diff should come from a separate, authenticated request.
 */
const rows: Array<{ kind: Kind; width: string }> = [
  { kind: "context", width: "w-7/12" },
  { kind: "context", width: "w-5/12" },
  { kind: "del", width: "w-8/12" },
  { kind: "del", width: "w-4/12" },
  { kind: "add", width: "w-9/12" },
  { kind: "add", width: "w-6/12" },
  { kind: "add", width: "w-7/12" },
  { kind: "context", width: "w-3/12" },
  { kind: "context", width: "w-6/12" },
  { kind: "add", width: "w-5/12" },
];

const sign: Record<Kind, string> = { context: " ", add: "+", del: "-" };
const signColor: Record<Kind, string> = {
  context: "text-ink-3",
  add: "text-accent",
  del: "text-ink-3",
};
const barColor: Record<Kind, string> = {
  context: "bg-line",
  add: "bg-accent/30",
  del: "bg-line-strong",
};
const rowColor: Record<Kind, string> = {
  context: "",
  add: "bg-accent/[0.04]",
  del: "",
};

export async function LockedDiff({
  stats,
}: {
  stats: SolutionPreview["diffStats"];
}) {
  const t = (await getT()).fix;
  return (
    <section aria-labelledby="diff-heading">
      <h2 id="diff-heading" className="text-xl font-semibold tracking-[-0.02em]">
        {t.diffTitle}
      </h2>
      <Card className="mt-4 overflow-hidden">
        <div className="flex h-11 items-center justify-between gap-3 border-b border-line px-4 font-mono text-xs">
          <span className="truncate text-ink-2">
            {t.files(stats.files)} ·{" "}
            <span className="text-accent">+{stats.additions}</span>{" "}
            <span className="text-ink-3">−{stats.deletions}</span>
          </span>
          <span className="flex shrink-0 items-center gap-1.5 text-ink-3">
            <Lock className="size-3.5" aria-hidden />
            {t.locked}
          </span>
        </div>
        <div aria-hidden className="py-3 font-mono text-xs select-none">
          {rows.map((row, index) => (
            <div
              key={index}
              className={`grid h-7 grid-cols-[3rem_1.25rem_minmax(0,1fr)] items-center pr-4 ${rowColor[row.kind]}`}
            >
              <span className="pr-3 text-right text-ink-3/60 tabular-nums">
                {index + 12}
              </span>
              <span className={signColor[row.kind]}>{sign[row.kind]}</span>
              <span className={`h-2 rounded-sm ${row.width} ${barColor[row.kind]}`} />
            </div>
          ))}
        </div>
        <p className="sr-only">{t.lockedNote}</p>
      </Card>
    </section>
  );
}
