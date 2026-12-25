import { getT } from "@/i18n/server";
import { navItems } from "@/lib/site";
import { AuthLink } from "./AuthLink";
import { Container } from "./Container";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Logo } from "./Logo";
import { MobileNav } from "./MobileNav";
import { NavLinks } from "./NavLinks";

export async function Header() {
  const t = await getT();
  const items = navItems.map((item) => ({
    label: t.nav[item.key],
    href: item.href,
  }));

  return (
    <header className="sticky top-0 z-40 border-b border-line-soft bg-canvas/85 backdrop-blur-md">
      <div className="border-b border-line-soft bg-surface/90 py-1.5 text-xs text-ink-2">
        <Container className="flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-center">
          <span>{t.common.archiveNotice}</span>
          <a
            href="https://github.com/BYEONGJUN33/flowanyway/blob/main/RETROSPECTIVE.md"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-accent hover:underline"
          >
            {t.common.archiveLinkLabel}
          </a>
        </Container>
      </div>
      <Container className="flex h-14 items-center gap-4 md:gap-6 lg:gap-8">
        <Logo />
        <nav
          aria-label={t.nav.mainLabel}
          className="hidden items-center gap-5 text-sm md:flex lg:gap-6"
        >
          <NavLinks items={items} />
        </nav>
        <div className="ml-auto flex items-center gap-1.5">
          <LanguageSwitcher placement="header" />
          <div className="hidden sm:block">
            <AuthLink variant="header" />
          </div>
          <div className="md:hidden">
            <MobileNav items={items} />
          </div>
        </div>
      </Container>
    </header>
  );
}
