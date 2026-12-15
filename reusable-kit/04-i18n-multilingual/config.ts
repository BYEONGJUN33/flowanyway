/**
 * Language setup. To add a language: add its code here, add a dictionary in
 * `./dictionaries`, and register it in `./dictionaries/index.ts`.
 *
 * URLs: the default locale has no prefix (`/`, `/fixes/...`), every other
 * locale is prefixed (`/ko`, `/ko/fixes/...`). `next.config.ts` rewrites the
 * unprefixed paths onto `app/[lang]`.
 */
export const locales = ["en", "ko"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";

/** Native names, shown in the language switcher. */
export const localeNames: Record<Locale, string> = {
  en: "English",
  ko: "한국어",
};

/**
 * Locales search engines may index. Korean stays out until the fix content
 * itself is translated; remove this guard to open it up.
 */
export const indexedLocales: readonly Locale[] = ["en"];

export function isLocale(value: string | undefined): value is Locale {
  return locales.includes(value as Locale);
}

/** "/fixes/x" -> "/ko/fixes/x", "/#pricing" -> "/ko#pricing". English is unchanged. */
export function localizeHref(locale: Locale, href: string): string {
  if (locale === defaultLocale || !href.startsWith("/")) return href;
  if (href === "/") return `/${locale}`;
  if (href.startsWith("/#") || href.startsWith("/?")) {
    return `/${locale}${href.slice(1)}`;
  }
  return `/${locale}${href}`;
}

/** "/ko/fixes/x" -> "/fixes/x". Also accepts the internal "/en/..." form. */
export function stripLocale(pathname: string): string {
  const [, first, ...rest] = pathname.split("/");
  if (isLocale(first)) return `/${rest.join("/")}`;
  return pathname || "/";
}
