import { LocaleLink } from "@/i18n/client";
import { getT } from "@/i18n/server";
import { legalItems, navItems, site } from "@/lib/site";
import { Container } from "./Container";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Logo } from "./Logo";

export async function Footer() {
  const t = await getT();
  return (
    <footer className="mt-auto border-t border-line-soft">
      <Container className="flex flex-col gap-6 py-8 sm:gap-8 sm:py-10 md:flex-row md:items-start md:justify-between">
        <div>
          <Logo />
          <p className="mt-2 max-w-md text-sm leading-6 text-pretty text-ink-3">
            {t.footer.tagline}
          </p>
        </div>
        <nav
          aria-label={t.nav.footerLabel}
          className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-ink-2"
        >
          {navItems.map((item) => (
            <LocaleLink
              key={item.href}
              href={item.href}
              className="flex h-10 items-center transition-colors duration-150 ease-out hover:text-ink"
            >
              {t.nav[item.key]}
            </LocaleLink>
          ))}
        </nav>
      </Container>
      <Container className="flex flex-col gap-x-8 gap-y-2 border-t border-line-soft py-5 text-xs text-ink-3 lg:flex-row lg:items-center">
        <span className="font-mono">
          © {site.copyrightYear} {site.name} · {site.domain}
        </span>
        <nav
          aria-label={t.footer.legalLabel}
          className="flex flex-wrap items-center gap-x-5 lg:ml-auto"
        >
          {legalItems.map((item) => (
            <LocaleLink
              key={item.href}
              href={item.href}
              className="flex h-10 items-center transition-colors duration-150 ease-out hover:text-ink"
            >
              {t.legal[item.key]}
            </LocaleLink>
          ))}
          <a
            href={`mailto:${site.supportEmail}`}
            className="flex h-10 items-center font-mono transition-colors duration-150 ease-out hover:text-ink"
          >
            {site.supportEmail}
          </a>
        </nav>
        <LanguageSwitcher
          placement="footer"
          className="-ml-2.5 self-start lg:ml-0 lg:self-auto"
        />
      </Container>
    </footer>
  );
}
