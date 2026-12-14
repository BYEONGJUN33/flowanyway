import { LocaleLink } from "@/i18n/client";
import { getT } from "@/i18n/server";
import { site } from "@/lib/site";

export async function Logo() {
  const t = await getT();
  return (
    <LocaleLink
      href="/"
      aria-label={t.common.home(site.name)}
      className="inline-flex h-10 items-center gap-2.5 text-base font-semibold tracking-[-0.02em]"
    >
      <span aria-hidden className="size-2 rotate-45 bg-accent" />
      {site.name}
    </LocaleLink>
  );
}
