"use client";

import { LogOut } from "lucide-react";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { buttonClass } from "@/components/ui/Button";
import { GitHubIcon } from "@/components/ui/GitHubIcon";
import { LocaleLink, useT } from "@/i18n/client";
import { stripLocale } from "@/i18n/config";
import { signInHref } from "@/lib/site";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type AuthView = "signedOut" | "signedIn" | "none";

interface Props {
  variant: "header" | "menu";
  onNavigate?: () => void;
}

function AuthActionButton({
  view,
  variant,
  onNavigate,
}: Props & { view: AuthView }) {
  const t = useT().common;
  if (view === "none") return null;

  const header = variant === "header";
  const signedIn = view === "signedIn";
  const cls = buttonClass({
    variant: signedIn && header ? "ghost" : "secondary",
    size: header ? "sm" : "md",
    className: header ? undefined : "mt-4 w-full",
  });

  if (signedIn) {
    return (
      <a href="/auth/signout" onClick={onNavigate} className={cls}>
        <LogOut className="size-4" aria-hidden />
        {t.signOut}
      </a>
    );
  }

  return (
    <LocaleLink href={signInHref} onClick={onNavigate} className={cls}>
      <GitHubIcon className="size-4" />
      {t.signIn}
    </LocaleLink>
  );
}

function LiveAuthLink(props: Props) {
  const path = stripLocale(usePathname());
  const [hasSession, setHasSession] = useState<boolean>(
    path === "/dashboard" || path.startsWith("/billing/"),
  );

  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      return;
    }
    const supabase = createSupabaseBrowserClient();
    supabase.auth.getSession().then(({ data }) => {
      setHasSession(Boolean(data.session));
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setHasSession(Boolean(session));
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const view: AuthView =
    path === signInHref ? "none" : hasSession ? "signedIn" : "signedOut";

  return <AuthActionButton {...props} view={view} />;
}

export function AuthLink(props: Props) {
  return (
    <Suspense fallback={<AuthActionButton {...props} view="signedOut" />}>
      <LiveAuthLink {...props} />
    </Suspense>
  );
}
