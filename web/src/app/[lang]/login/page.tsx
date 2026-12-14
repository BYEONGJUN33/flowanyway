import { Check } from "lucide-react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Container } from "@/components/layout/Container";
import {
  centeredPageClass,
  markTileClass,
} from "@/components/layout/NoticeCard";
import { buttonClass } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { GitHubIcon } from "@/components/ui/GitHubIcon";
import { LocaleLink } from "@/i18n/client";
import { localizeHref } from "@/i18n/config";
import { getLocale, getT } from "@/i18n/server";
import { afterSignInHref } from "@/lib/site";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t.meta.login, robots: { index: false } };
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginCard oauthHref="/auth/github?next=/dashboard" />}>
      <LoginSessionGate />
    </Suspense>
  );
}

async function LoginSessionGate() {
  const locale = await getLocale();
  const targetAfterSignIn = localizeHref(locale, afterSignInHref);

  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      redirect(targetAfterSignIn);
    }
  } catch {
    // Allow rendering login screen if cookies aren't present
  }

  return (
    <LoginCard
      oauthHref={`/auth/github?next=${encodeURIComponent(targetAfterSignIn)}`}
    />
  );
}

async function LoginCard({ oauthHref }: { oauthHref: string }) {
  const t = await getT();
  const linkClass = "text-ink-2 underline underline-offset-2 hover:text-ink";

  return (
    <Container className={centeredPageClass}>
      <Card className="w-full max-w-md p-6 sm:p-8">
        <div className={markTileClass}>
          <span aria-hidden className="size-2.5 rotate-45 bg-accent" />
        </div>
        <h1 className="mt-5 text-2xl leading-tight font-semibold tracking-[-0.02em]">
          {t.login.title}
        </h1>
        <ul className="mt-5 space-y-3">
          {t.login.points.map((point) => (
            <li key={point} className="flex gap-2.5 text-sm leading-5 text-ink-2">
              <Check
                className="mt-0.5 size-4 shrink-0 text-accent"
                strokeWidth={1.75}
                aria-hidden
              />
              {point}
            </li>
          ))}
        </ul>
        {/* Native anchor prevents Next.js prefetching OAuth initiation endpoints */}
        <a
          href={oauthHref}
          className={buttonClass({
            variant: "primary",
            className: "mt-7 h-11 w-full",
          })}
        >
          <GitHubIcon className="size-4" />
          {t.login.cta}
        </a>
        <p className="mt-4 text-xs leading-5 text-ink-3">
          {t.login.legalBefore}
          <LocaleLink href="/terms" className={linkClass}>
            {t.legal.terms}
          </LocaleLink>
          {t.login.legalBetween}
          <LocaleLink href="/privacy" className={linkClass}>
            {t.legal.privacy}
          </LocaleLink>
          {t.login.legalAfter}
        </p>
      </Card>
    </Container>
  );
}
