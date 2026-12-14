import type { Locale } from "@/i18n/config";

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** 0.05 -> "$0.05", 4.5 -> "$4.50" */
export function formatUsd(amount: number): string {
  return usd.format(amount);
}

/** 2 -> "$2", 0.5 -> "$0.50". For round plan prices. */
export function formatPlanPrice(amount: number): string {
  return Number.isInteger(amount) ? `$${amount}` : formatUsd(amount);
}

/** 2 -> "+$2.00", -0.05 -> "−$0.05". For changes to a balance. */
export function formatSignedUsd(amount: number): string {
  return `${amount < 0 ? "−" : "+"}${usd.format(Math.abs(amount))}`;
}

/** "2026-12-14T02:10:00Z" -> "Dec 14, 2026" (ko: "2026. 12. 14."), in UTC. */
export function formatDate(iso: string, locale: Locale = "en"): string {
  return new Intl.DateTimeFormat(locale === "ko" ? "ko-KR" : "en-US", {
    year: "numeric",
    month: locale === "ko" ? "numeric" : "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(iso));
}

const durationUnits: Record<Locale, { hour: string; minute: string }> = {
  en: { hour: "h", minute: "m" },
  ko: { hour: "시간", minute: "분" },
};

/** 100 -> "1h 40m" (ko: "1시간 40분"), 45 -> "45m" */
export function formatDuration(
  totalMinutes: number,
  locale: Locale = "en",
): string {
  const unit = durationUnits[locale];
  const minutes = Math.max(0, Math.round(totalMinutes));
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}${unit.minute}`;
  if (m === 0) return `${h}${unit.hour}`;
  return `${h}${unit.hour} ${m}${unit.minute}`;
}

/** 0.96 -> "96%" */
export function formatPercent(ratio: number): string {
  return `${Math.round(ratio * 100)}%`;
}
