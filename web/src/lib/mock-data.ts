/**
 * MOCK DATA ONLY. Every value in this file is a placeholder for the UI shell.
 *
 * Do not import this file from pages or components. Go through `./data.ts`,
 * which is the single place to swap in the real backend.
 */
import type { Locale } from "@/i18n/config";
import type {
  FrameworkFilter,
  PlanId,
  PricingPlan,
  SolutionPreview,
  UsageEntry,
  UserDashboardMock,
} from "./types";

export const mockFrameworkFilters: FrameworkFilter[] = [
  { id: "all", label: "All" },
  { id: "nextjs", label: "Next.js" },
  { id: "supabase", label: "Supabase" },
  { id: "tailwind", label: "Tailwind v4" },
  { id: "payments", label: "Stripe / Polar" },
  { id: "mcp", label: "MCP" },
  { id: "orm", label: "Prisma / Drizzle" },
];

export const mockFixes: SolutionPreview[] = [
  {
    slug: "nextjs-hydration-mismatch-date-locale",
    title: "Hydration failed: server HTML didn't match the client",
    framework: "nextjs",
    frameworkLabel: "Next.js",
    version: "15.1",
    tags: ["React 19", "App Router"],
    errorMessage:
      "Error: Hydration failed because the server rendered HTML didn't match the client.",
    rootCause:
      "A value that differs between the server and the browser, such as a locale-formatted date or Date.now(), is rendered during the first pass. React compares the server HTML with the client render, finds different text and discards the server tree.",
    auditScore: 93,
    tsCompiled: true,
    estimatedSavingsUsd: 4.5,
    priceUsd: 0.05,
    diffStats: { files: 2, additions: 14, deletions: 6 },
    verifiedAt: "2026-12-01",
  },
  {
    slug: "supabase-rls-insert-violates-policy",
    title: "New row violates row-level security policy on insert",
    framework: "supabase",
    frameworkLabel: "Supabase",
    version: "JS v2",
    tags: ["Postgres", "RLS"],
    errorMessage:
      'new row violates row-level security policy for table "profiles"',
    rootCause:
      "The table has RLS enabled with a SELECT policy but no INSERT policy that matches the signed-in user, so the insert is rejected even though the user is authenticated.",
    auditScore: 96,
    tsCompiled: true,
    estimatedSavingsUsd: 3.8,
    priceUsd: 0.05,
    diffStats: { files: 1, additions: 9, deletions: 0 },
    verifiedAt: "2026-11-28",
  },
  {
    slug: "tailwind-v4-unknown-utility-class",
    title: "Cannot apply unknown utility class after upgrading to v4",
    framework: "tailwind",
    frameworkLabel: "Tailwind",
    version: "v4.0",
    tags: ["PostCSS", "@theme"],
    errorMessage: "Cannot apply unknown utility class: bg-background",
    rootCause:
      "Tailwind v4 reads theme values from CSS @theme variables instead of tailwind.config.js, so custom colors defined only in the old config no longer generate utilities.",
    auditScore: 91,
    tsCompiled: true,
    estimatedSavingsUsd: 2.1,
    priceUsd: 0.05,
    diffStats: { files: 2, additions: 18, deletions: 11 },
    verifiedAt: "2026-11-30",
  },
  {
    slug: "polar-webhook-signature-verification-failed",
    title: "Polar webhook signature verification fails in a route handler",
    framework: "payments",
    frameworkLabel: "Polar",
    version: "Webhooks",
    tags: ["Next.js Route Handler"],
    errorMessage: "WebhookVerificationError: No matching signature found",
    rootCause:
      "The handler parses the request as JSON before verifying it. The signature is computed over the raw body bytes, so the re-serialized payload never matches.",
    auditScore: 94,
    tsCompiled: true,
    estimatedSavingsUsd: 6.2,
    priceUsd: 0.5,
    diffStats: { files: 1, additions: 12, deletions: 7 },
    verifiedAt: "2026-12-03",
  },
  {
    slug: "mcp-stdio-connection-closed",
    title: "MCP server exits with Connection closed on startup",
    framework: "mcp",
    frameworkLabel: "MCP",
    version: "stdio",
    tags: ["Claude Code", "Windows"],
    errorMessage: "MCP error -32000: Connection closed",
    rootCause:
      "The server writes log lines to stdout. The stdio transport treats stdout as the JSON-RPC channel, so the first non-JSON line breaks the handshake and the client closes the connection.",
    auditScore: 92,
    tsCompiled: true,
    estimatedSavingsUsd: 3.4,
    priceUsd: 0.05,
    diffStats: { files: 2, additions: 8, deletions: 5 },
    verifiedAt: "2026-11-25",
  },
  {
    slug: "prisma-client-bundled-for-browser",
    title: "PrismaClient cannot run in this browser environment",
    framework: "orm",
    frameworkLabel: "Prisma",
    version: "6.x",
    tags: ["Edge runtime"],
    errorMessage:
      "PrismaClient is unable to run in this browser environment, or has been bundled for the browser",
    rootCause:
      "A module that creates PrismaClient is imported from a client component or an edge route, so the bundler picks the browser build of the client, which has no query engine.",
    auditScore: 95,
    tsCompiled: true,
    estimatedSavingsUsd: 5.1,
    priceUsd: 0.1,
    diffStats: { files: 3, additions: 21, deletions: 9 },
    verifiedAt: "2026-12-02",
  },
  {
    slug: "nextjs-params-should-be-awaited",
    title: "params should be awaited before using its properties",
    framework: "nextjs",
    frameworkLabel: "Next.js",
    version: "16",
    tags: ["App Router", "Dynamic routes"],
    errorMessage:
      'Error: Route "/posts/[slug]" used `params.slug`. `params` should be awaited before using its properties.',
    rootCause:
      "Route params became a Promise. Code that still reads params.slug synchronously in a page, layout or generateMetadata accesses a property on the pending Promise.",
    auditScore: 97,
    tsCompiled: true,
    estimatedSavingsUsd: 2.9,
    priceUsd: 0.05,
    diffStats: { files: 4, additions: 12, deletions: 12 },
    verifiedAt: "2026-12-05",
  },
  {
    slug: "stripe-webhook-no-signatures-found",
    title: "Stripe webhook: no signatures found matching the expected signature",
    framework: "payments",
    frameworkLabel: "Stripe",
    version: "API 2026",
    tags: ["Next.js Route Handler"],
    errorMessage:
      "No signatures found matching the expected signature for payload. Are you passing the raw request body you received from Stripe?",
    rootCause:
      "The route calls request.json() and passes the parsed object to constructEvent. Stripe signs the exact raw text, so the handler has to read request.text() and verify that string.",
    auditScore: 94,
    tsCompiled: true,
    estimatedSavingsUsd: 5.6,
    priceUsd: 0.25,
    diffStats: { files: 1, additions: 10, deletions: 6 },
    verifiedAt: "2026-11-29",
  },
];

export const mockDashboard: UserDashboardMock = {
  user: { githubLogin: "your-handle" },
  planName: "Starter Pack",
  creditBalanceUsd: 0.5,
  unlocksLeft: 5,
  savedUsd: 18.5,
  savedMinutes: 100,
  successRate: 0.96,
  successWindow: 25,
  apiKeyMasked: "faw_live_••••••••••••",
};

/** Newest first. Titles, slugs and prices match `mockFixes` above. */
export const mockUsage: UsageEntry[] = [
  {
    id: "use_1007",
    at: "2026-12-14T02:10:00Z",
    kind: "unlock",
    description: "Hydration failed: server HTML didn't match the client",
    fixSlug: "nextjs-hydration-mismatch-date-locale",
    amountUsd: -0.05,
    status: "fixed",
  },
  {
    id: "use_1006",
    at: "2026-12-12T11:42:00Z",
    kind: "refund",
    description:
      "Stripe webhook: no signatures found matching the expected signature",
    fixSlug: "stripe-webhook-no-signatures-found",
    amountUsd: 0.25,
    status: "completed",
  },
  {
    id: "use_1005",
    at: "2026-12-12T11:31:00Z",
    kind: "unlock",
    description:
      "Stripe webhook: no signatures found matching the expected signature",
    fixSlug: "stripe-webhook-no-signatures-found",
    amountUsd: -0.25,
    status: "refunded",
  },
  {
    id: "use_1004",
    at: "2026-12-11T08:05:00Z",
    kind: "unlock",
    description: "PrismaClient cannot run in this browser environment",
    fixSlug: "prisma-client-bundled-for-browser",
    amountUsd: -0.1,
    status: "fixed",
  },
  {
    id: "use_1003",
    at: "2026-12-09T15:20:00Z",
    kind: "unlock",
    description: "New row violates row-level security policy on insert",
    fixSlug: "supabase-rls-insert-violates-policy",
    amountUsd: -0.05,
    status: "fixed",
  },
  {
    id: "use_1002",
    at: "2026-12-09T15:02:00Z",
    kind: "topup",
    description: "Starter Pack",
    amountUsd: 2,
    status: "completed",
  },
  {
    id: "use_1001",
    at: "2026-12-07T19:48:00Z",
    kind: "unlock",
    description: "params should be awaited before using its properties",
    fixSlug: "nextjs-params-should-be-awaited",
    amountUsd: -0.05,
    status: "fixed",
  },
];

const planBase: Array<Omit<PricingPlan, "headline" | "note">> = [
  { id: "free", name: "Free Trial", priceUsd: 0 },
  { id: "starter", name: "Starter Pack", priceUsd: 2 },
  { id: "builder", name: "Builder Pack", priceUsd: 5, recommended: true },
  { id: "pro", name: "Pro Pack", priceUsd: 10 },
];

/** Plan names stay in English in every language; only the descriptions are translated. */
const planCopy: Record<
  Locale,
  Record<PlanId, Pick<PricingPlan, "headline" | "note">>
> = {
  en: {
    free: { headline: "5 Free Unlocks", note: "No credit card required" },
    starter: { headline: "$2 prepaid credits", note: "Pay per unlock ($0.05-$0.50)" },
    builder: { headline: "$5 prepaid credits", note: "One-time pack, no subscription" },
    pro: {
      headline: "$10 prepaid credits",
      note: "Covers deep fixes & future releases",
    },
  },
  ko: {
    free: { headline: "무료 잠금 해제 5회", note: "신용카드 불필요" },
    starter: { headline: "$2 선불 크레딧", note: "건당 차감 ($0.05~$0.50)" },
    builder: { headline: "$5 선불 크레딧", note: "1회 결제, 자동 구독 없음" },
    pro: { headline: "$10 선불 크레딧", note: "심층 패치 및 신규 릴리스 포함" },
  },
};

export function mockPlans(locale: Locale): PricingPlan[] {
  return planBase.map((plan) => ({ ...plan, ...planCopy[locale][plan.id] }));
}
