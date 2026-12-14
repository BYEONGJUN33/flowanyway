import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

/** Flat surface, one step above the canvas, separated by a 1px hairline. */
export const cardClass = "rounded-xl border border-line bg-surface";

export function Card({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn(cardClass, className)} {...props} />;
}
