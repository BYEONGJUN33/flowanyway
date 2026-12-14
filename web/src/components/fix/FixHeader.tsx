import { BadgeCheck, Check } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { LocaleLink } from "@/i18n/client";
import { getT } from "@/i18n/server";
import type { SolutionPreview } from "@/lib/types";

export async function FixHeader({ fix }: { fix: SolutionPreview }) {
  const t = await getT();
  return (
    <header>
      <nav aria-label={t.fix.breadcrumbLabel} className="font-mono text-xs text-ink-3">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <LocaleLink href="/fixes" className="hover:text-ink">
              {t.nav.fixes}
            </LocaleLink>
          </li>
          <li aria-hidden>/</li>
          <li>{fix.frameworkLabel}</li>
        </ol>
      </nav>
      <h1
        // Fix content is stored in English in every language.
        lang="en"
        className="mt-4 max-w-3xl text-3xl leading-tight font-semibold tracking-[-0.03em] text-balance sm:text-[2.5rem]">
        {fix.title}
      </h1>
      <ul className="mt-6 flex flex-wrap gap-2">
        <li>
          <Badge>
            {fix.frameworkLabel} {fix.version}
          </Badge>
        </li>
        {fix.tags.map((tag) => (
          <li key={tag}>
            <Badge>{tag}</Badge>
          </li>
        ))}
        <li>
          <Badge tone="accent">
            <BadgeCheck className="size-3.5" aria-hidden />
            {t.fix.verifiedScore(fix.auditScore)}
          </Badge>
        </li>
        {fix.tsCompiled ? (
          <li>
            <Badge tone="accent">
              <Check className="size-3.5" aria-hidden />
              {t.fix.tsCompiled}
            </Badge>
          </li>
        ) : null}
      </ul>
    </header>
  );
}
