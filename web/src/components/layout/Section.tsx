import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { LocaleLink } from "@/i18n/client";
import { Container } from "./Container";

/** A landing-page band: hairline on top, heading, then content. */
export function Section({
  id,
  title,
  description,
  more,
  children,
}: {
  id: string;
  title: string;
  description?: string;
  /** Link to the page that covers this section in full. */
  more?: { label: string; href: string };
  children: ReactNode;
}) {
  const headingId = `${id}-heading`;
  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className="border-t border-line-soft py-12 sm:py-16 lg:py-22"
    >
      <Container>
        <div className="mb-6 flex flex-col gap-3 sm:mb-10 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
          <div className="max-w-2xl">
            <h2
              id={headingId}
              className="text-[1.75rem] leading-tight font-semibold tracking-[-0.03em] sm:text-4xl"
            >
              {title}
            </h2>
            {description ? (
              <p className="mt-3 whitespace-pre-line text-base leading-7 text-pretty text-ink-2">
                {description}
              </p>
            ) : null}
          </div>
          {more ? (
            <LocaleLink
              href={more.href}
              className="inline-flex h-10 shrink-0 items-center gap-1.5 text-sm text-accent hover:underline"
            >
              {more.label}
              <ArrowRight className="size-4" aria-hidden />
            </LocaleLink>
          ) : null}
        </div>
        {children}
      </Container>
    </section>
  );
}
