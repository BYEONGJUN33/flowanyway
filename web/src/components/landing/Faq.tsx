import { Plus } from "lucide-react";
import { Card } from "@/components/ui/Card";

/** Questions that open in place. Plain <details>, so it works without scripts. */
export function Faq({ items }: { items: ReadonlyArray<{ q: string; a: string }> }) {
  return (
    <Card className="divide-y divide-line-soft">
      {items.map((item) => (
        <details key={item.q} className="group">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-4 py-3 sm:px-5 text-base font-medium [&::-webkit-details-marker]:hidden">
            {item.q}
            <Plus
              className="size-4 shrink-0 text-ink-3 transition-transform duration-150 ease-out group-open:rotate-45"
              aria-hidden
            />
          </summary>
          <p className="max-w-2xl whitespace-pre-line px-4 pb-4 text-sm leading-6 text-pretty text-ink-2 sm:px-5 sm:pb-5">
            {item.a}
          </p>
        </details>
      ))}
    </Card>
  );
}
