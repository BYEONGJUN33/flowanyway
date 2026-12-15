import { lang } from "next/root-params";
import { defaultLocale, isLocale, type Locale } from "./config";
import { type Dictionary, dictionaries } from "./dictionaries";

/**
 * Server Components read the language from the `[lang]` root segment, so no
 * page has to pass it down by hand. Client Components use `./client` instead.
 */
export async function getLocale(): Promise<Locale> {
  const value = await lang();
  return isLocale(value) ? value : defaultLocale;
}

/** UI copy for the current request's language. */
export async function getT(): Promise<Dictionary> {
  return dictionaries[await getLocale()];
}
