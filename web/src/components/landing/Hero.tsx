import { BadgeCheck } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { ButtonLink } from "@/components/ui/Button";
import { getT } from "@/i18n/server";
import { signInHref, site } from "@/lib/site";
import type { SolutionPreview } from "@/lib/types";
import { HeroSearch } from "./HeroSearch";
import { HeroStory } from "./HeroStory";
import { InstallSnippet } from "./InstallSnippet";

export async function Hero({ fixes }: { fixes: SolutionPreview[] }) {
  const t = await getT();
  return (
    <section
      id="overview"
      aria-labelledby="hero-heading"
      className="py-10 sm:py-14 lg:py-20 xl:py-24"
    >
      <Container className="grid items-start gap-10 xl:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] xl:items-center xl:gap-12">
        <div className="relative z-10 animate-enter">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 font-mono text-xs text-ink-2">
            <BadgeCheck className="size-3.5 text-accent" aria-hidden />
            <span>{t.hero.eyebrow(fixes.length)}</span>
          </div>

          <h1
            id="hero-heading"
            className="max-w-2xl text-[2.15rem] leading-[1.1] font-semibold tracking-[-0.035em] text-balance sm:text-[2.85rem] lg:text-[3.35rem]"
          >
            {t.hero.title.before}
            <span className="text-ink-3">{t.hero.title.highlight}</span>
            {t.hero.title.after}
          </h1>

          <p className="mt-5 max-w-lg text-base leading-7 text-pretty text-ink-2 sm:text-[17px]">
            {t.hero.body}
          </p>

          <div className="mt-7 max-w-xl">
            <HeroSearch fixes={fixes} />
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <ButtonLink
              href={signInHref}
              variant="primary"
              className="w-full sm:w-auto"
            >
              {t.hero.cta}
            </ButtonLink>
            <InstallSnippet
              command={site.installCommand}
              copyLabel={t.hero.copyInstall}
              className="w-full sm:w-auto"
            />
          </div>

          <p className="mt-5 text-xs leading-5 text-ink-3">
            {t.hero.brandLine}
          </p>
        </div>

        <div className="animate-enter [animation-delay:120ms]">
          <HeroStory fixes={fixes} />
        </div>
      </Container>
    </section>
  );
}
