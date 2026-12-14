"use client";

import Link from "next/link";
import { type ComponentProps, createContext, type ReactNode, useContext } from "react";
import { defaultLocale, type Locale, localizeHref } from "./config";
import { type Dictionary, dictionaries } from "./dictionaries";

const LocaleContext = createContext<Locale>(defaultLocale);

/** Set once in the root layout with the language of the current URL. */
export function I18nProvider({
  locale,
  children,
}: {
  locale: Locale;
  children: ReactNode;
}) {
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;
}

export function useLocale(): Locale {
  return useContext(LocaleContext);
}

/** UI copy for Client Components. Server Components use `getT()` instead. */
export function useT(): Dictionary {
  return dictionaries[useLocale()];
}

/**
 * `next/link` for in-site paths. Write the href without a language
 * (`/fixes/x`); the current language's prefix is added here.
 */
export function LocaleLink({
  href,
  ...props
}: Omit<ComponentProps<typeof Link>, "href"> & { href: string }) {
  const locale = useLocale();
  return <Link href={localizeHref(locale, href)} {...props} />;
}
