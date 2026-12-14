import type { ComponentProps, ReactNode } from "react";
import { LocaleLink } from "@/i18n/client";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "ghost";
type Size = "sm" | "md";

const base =
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-lg font-medium whitespace-nowrap transition-[background-color,border-color,color,transform] duration-150 ease-out active:scale-[0.97]";

const variants: Record<Variant, string> = {
  // The single bright surface on a screen. Use at most once per view.
  primary: "bg-ink text-canvas hover:bg-zinc-300",
  secondary:
    "border border-line bg-surface text-ink hover:border-line-strong hover:bg-raised",
  ghost: "text-ink-2 hover:bg-raised hover:text-ink",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-3 text-[13px]",
  md: "h-10 px-4 text-sm",
};

interface StyleProps {
  variant?: Variant;
  size?: Size;
  className?: string;
}

export function buttonClass({
  variant = "secondary",
  size = "md",
  className,
}: StyleProps = {}): string {
  return cn(base, variants[variant], sizes[size], className);
}

export function Button({
  variant,
  size,
  className,
  type = "button",
  ...props
}: ComponentProps<"button"> & StyleProps) {
  return (
    <button
      type={type}
      className={buttonClass({ variant, size, className })}
      {...props}
    />
  );
}

export function ButtonLink({
  href,
  variant,
  size,
  className,
  children,
}: StyleProps & { href: string; children: ReactNode }) {
  return (
    <LocaleLink
      href={href}
      className={buttonClass({ variant, size, className })}
    >
      {children}
    </LocaleLink>
  );
}
