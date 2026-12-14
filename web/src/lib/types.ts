/**
 * Data contracts between the UI and the backend.
 * Paid diff/code fields NEVER appear in `SolutionPreview`.
 */

export type Framework =
  | "nextjs"
  | "supabase"
  | "tailwind"
  | "payments"
  | "mcp"
  | "orm"
  | "auth"
  | "runtime";

export type FrameworkFilterId = Framework | "all";

export interface FrameworkFilter {
  id: FrameworkFilterId;
  label: string;
}

export interface SolutionPreview {
  id?: string;
  slug: string;
  title: string;
  framework: Framework;
  /** Display name, e.g. "Next.js" or "Supabase + Next.js". */
  frameworkLabel: string;
  /** Display version, e.g. ">=15.0.0". */
  version: string;
  /** Extra context badges, e.g. "app-router", "rls". */
  tags: string[];
  /** Alternative error messages / codes that map to the same root cause. */
  searchAliases?: string[];
  /** The raw error message as the developer sees it. */
  errorMessage: string;
  /** Free root-cause summary. */
  rootCause: string;
  /** Multi-stage audit score, 0 to 100. */
  auditScore: number;
  /** Whether the patched code passed the TypeScript compiler. */
  tsCompiled: boolean;
  /** Estimated token spend the fix saves, in USD. */
  estimatedSavingsUsd: number;
  /** Unlock price in USD. */
  priceUsd: number;
  /** Public metadata about the locked diff (no code exposed). */
  diffStats: {
    files: number;
    additions: number;
    deletions: number;
  };
  /** ISO date of the last verification run. */
  verifiedAt: string;
}

export interface UserDashboardMock {
  user: {
    id?: string;
    githubLogin: string;
  };
  planName: string;
  creditBalanceUsd: number;
  unlocksLeft: number;
  savedUsd: number;
  savedMinutes: number;
  /** Share of unlocks that fixed the error, 0 to 1. */
  successRate: number;
  /** How many recent unlocks the success rate covers. */
  successWindow: number;
  resolvedFixesCount?: number;
  /** Masked API key prefix. Full key is only ever shown once upon creation. */
  apiKeyMasked: string;
  hasApiKey?: boolean;
}

export type UsageKind = "topup" | "unlock" | "refund";
export type UsageStatus = "completed" | "fixed" | "refunded";

export interface UsageEntry {
  id: string;
  at: string;
  kind: UsageKind;
  description: string;
  fixSlug?: string;
  amountUsd: number;
  status: UsageStatus;
}

export type PlanId = "free" | "starter" | "builder" | "pro";

export interface PricingPlan {
  id: PlanId;
  name: string;
  priceUsd: number;
  headline: string;
  note: string;
  recommended?: boolean;
}
