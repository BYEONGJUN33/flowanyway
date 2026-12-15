import { Check, Terminal } from "lucide-react";
import { InstallSnippet } from "@/components/landing/InstallSnippet";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { getT } from "@/i18n/server";
import { formatUsd } from "@/lib/format";
import { signInHref, site } from "@/lib/site";
import type { SolutionPreview } from "@/lib/types";

/**
 * MCP-first Unlock Card:
 * Clarifies transparently that verified patches are delivered directly to the user's
 * coding agent via MCP/API (never rendered as raw scrapeable code on the web).
 */
export async function UnlockCard({ fix }: { fix: SolutionPreview }) {
  const all = await getT();
  const t = all.fix;
  const price = formatUsd(fix.priceUsd);
  const includes = t.includes(fix.auditScore);

  return (
    <Card className="p-5 sm:p-6">
      <div className="inline-flex items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-2.5 py-1 font-mono text-xs text-accent">
        <Terminal className="size-3.5" aria-hidden />
        <span>MCP · API Delivery</span>
      </div>

      <h2 className="mt-4 text-lg font-semibold tracking-[-0.02em]">
        {t.unlockTitle}
      </h2>
      <p className="mt-1 font-mono text-sm text-ink-2">
        {site.betaFreeMode ? t.betaFreeLine : t.priceLine(price)}
      </p>

      <ul className="mt-5 space-y-2.5 text-sm text-ink-2">
        {includes.map((item) => (
          <li key={item} className="flex gap-2.5">
            <Check className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
            {item}
          </li>
        ))}
      </ul>

      <div className="mt-5">
        <InstallSnippet
          command={site.installCommand}
          copyLabel={all.hero.copyInstall}
          className="w-full"
        />
      </div>

      <ButtonLink href={signInHref} variant="primary" className="mt-3 w-full">
        {t.unlockCta()}
      </ButtonLink>

      <p className="mt-3.5 whitespace-pre-line text-xs leading-5 text-pretty text-ink-2">
        {t.mcpOnlyNote}
      </p>

      <p className="mt-3 whitespace-pre-line text-xs leading-5 text-pretty text-ink-3">
        {t.refund}
      </p>

      <p className="mt-4 border-t border-line-soft pt-3.5 font-mono text-xs text-accent">
        {t.saves(formatUsd(fix.estimatedSavingsUsd))}
      </p>
    </Card>
  );
}
