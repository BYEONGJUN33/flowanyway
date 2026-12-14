import type { ReactNode } from "react";
import { cardClass } from "@/components/ui/Card";
import { cn } from "@/lib/cn";
import { Container } from "./Container";

/**
 * Layout of a page that is one centered card. The area is at least as tall
 * as the screen below the header (3.5rem), so the card sits in the middle
 * of the screen and the footer starts below the fold.
 */
export const centeredPageClass =
  "flex min-h-[calc(100svh-3.5rem)] flex-1 flex-col items-center justify-center py-16";

/** The square tile that holds a centered card's icon or mark. */
export const markTileClass =
  "flex size-10 items-center justify-center rounded-lg border border-line bg-canvas";

/**
 * A page that is a single centered card: an icon, a title, a short message
 * and one or two buttons. Used for payment results and the error screen.
 */
export function NoticeCard({
  icon,
  title,
  children,
  actions,
}: {
  icon: ReactNode;
  title: string;
  /** The message, as one or more paragraphs. */
  children: ReactNode;
  actions: ReactNode;
}) {
  return (
    <Container className={centeredPageClass}>
      <div className={cn(cardClass, "w-full max-w-md p-5 sm:p-8")}>
        <div className={markTileClass}>{icon}</div>
        <h1 className="mt-5 text-2xl leading-tight font-semibold tracking-[-0.02em]">
          {title}
        </h1>
        <div className="mt-3 space-y-2 text-sm leading-6 text-ink-2">
          {children}
        </div>
        <div className="mt-7 flex flex-col gap-2 sm:flex-row">{actions}</div>
      </div>
    </Container>
  );
}
