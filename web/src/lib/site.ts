/** Static site configuration. Not backend data. Translatable copy lives in `src/i18n`. */
export const site = {
  name: "FlowAnyway",
  domain: "flowanyway.com",
  url: "https://flowanyway.com",
  installCommand: "npx -y flowanyway-mcp",
  copyrightYear: 2026,
  /** PLACEHOLDER: confirm this mailbox exists before launch. */
  supportEmail: "support@flowanyway.com",
  /** Public Beta Free Mode: keeps Polar billing code intact while pausing charges ($0 unlocks). */
  betaFreeMode: true,
} as const;

export function isBetaFreeMode(): boolean {
  return site.betaFreeMode && process.env.FLOWANYWAY_BETA_FREE !== "false";
}

export interface NavItem {
  /** Key of the label in the `nav` section of the dictionaries. */
  key: "fixes" | "pricing" | "docs" | "dashboard";
  /** Written without a language prefix; links add it. */
  href: string;
}

export const navItems: NavItem[] = [
  { key: "fixes", href: "/fixes" },
  { key: "pricing", href: "/pricing" },
  { key: "docs", href: "/docs" },
  { key: "dashboard", href: "/dashboard" },
];

export interface LegalItem {
  /** Key of the title in the `legal` section of the dictionaries. */
  key: "terms" | "privacy" | "refund";
  href: string;
}

export const legalItems: LegalItem[] = [
  { key: "terms", href: "/terms" },
  { key: "privacy", href: "/privacy" },
  { key: "refund", href: "/refund" },
];

/** Where every sign-in / start / buy / unlock button leads. */
export const signInHref = "/login";

/**
 * AUTH SLOT. Until GitHub OAuth is wired, "Continue with GitHub" goes
 * straight to the dashboard and "Sign out" goes home. Once auth exists, a
 * visitor without a session who opens `/dashboard` should be redirected to
 * `signInHref`.
 */
export const afterSignInHref = "/dashboard";
export const afterSignOutHref = "/";

/**
 * CHECKOUT SLOT. The pages the payment provider sends the buyer back to.
 * Give these to the checkout call as its success and cancel URLs (with the
 * language prefix of the page the buyer started from).
 */
export const billingReturn = {
  success: "/billing/success",
  cancel: "/billing/cancel",
} as const;
