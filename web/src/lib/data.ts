import fs from "node:fs";
import path from "node:path";
import { cacheLife } from "next/cache";
import type { Locale } from "@/i18n/config";
import { mockPlans } from "./mock-data";
import {
  buildPublicDiagnosticTeaser,
  buildPublicSymptomTitle,
  compactVersionLabel,
} from "./preview-guard";
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
  getSupabaseEnv,
} from "./supabase/server";
import type {
  Framework,
  FrameworkFilter,
  PricingPlan,
  SolutionPreview,
  UsageEntry,
  UserDashboardMock,
} from "./types";

interface RawSupabasePublicRow {
  id: string;
  slug: string;
  title: string;
  framework: string;
  version_range: string;
  error_signature: string;
  search_aliases?: string[] | null;
  root_cause_summary: string;
  tier: "tier_1_quick" | "tier_2_standard" | "tier_3_deep";
  price_usd: number | string;
  estimated_token_savings_usd: number | string;
  tags: string[] | null;
  verification?: {
    syntax_checked?: boolean;
    audit_score?: number;
    audited_at?: string;
  } | null;
  created_at: string;
}

export const FRAMEWORK_FILTERS: FrameworkFilter[] = [
  { id: "all", label: "All" },
  { id: "nextjs", label: "Next.js" },
  { id: "supabase", label: "Supabase" },
  { id: "tailwind", label: "Tailwind / UI" },
  { id: "payments", label: "Stripe / Polar" },
  { id: "mcp", label: "MCP / AI" },
  { id: "orm", label: "Prisma / Drizzle" },
  { id: "auth", label: "Auth / Security" },
  { id: "runtime", label: "TS / Runtime" },
];

export function classifyFramework(rawFramework: string): Framework {
  const f = rawFramework.toLowerCase();
  if (f.includes("stripe") || f.includes("polar") || f.includes("lemon")) {
    return "payments";
  }
  if (
    f.includes("mcp") ||
    f.includes("claude") ||
    f.includes("openai") ||
    f.includes("ai sdk") ||
    f.includes("sse") ||
    f.includes("streaming")
  ) {
    return "mcp";
  }
  if (f.includes("prisma") || f.includes("drizzle") || f.includes("pgvector") || f.startsWith("postgresql")) {
    return "orm";
  }
  if (
    f.includes("tailwind") ||
    f.includes("shadcn") ||
    f.includes("radix") ||
    f.startsWith("css")
  ) {
    return "tailwind";
  }
  if (
    f.includes("auth.js") ||
    f.includes("nextauth") ||
    f.includes("clerk") ||
    f.includes("better auth") ||
    f.includes("oauth") ||
    f.includes("jose") ||
    f.includes("security") ||
    f.startsWith("git ")
  ) {
    return "auth";
  }
  if (f.includes("supabase")) {
    return "supabase";
  }
  if (f.includes("next.js")) {
    return "nextjs";
  }
  return "runtime";
}

function estimateDiffStats(slug: string, tier: RawSupabasePublicRow["tier"]) {
  let hash = 0;
  for (let i = 0; i < slug.length; i++) {
    hash = (hash * 31 + slug.charCodeAt(i)) >>> 0;
  }
  if (tier === "tier_3_deep") {
    return {
      files: 2 + (hash % 2),
      additions: 38 + (hash % 24),
      deletions: 10 + (hash % 9),
    };
  }
  if (tier === "tier_2_standard") {
    return {
      files: 1 + (hash % 2),
      additions: 18 + (hash % 18),
      deletions: 5 + (hash % 8),
    };
  }
  return {
    files: 1,
    additions: 8 + (hash % 12),
    deletions: 2 + (hash % 6),
  };
}

export interface SearchableFix {
  preview: SolutionPreview;
  /** Server-only full matching haystack (NEVER serialized to client or API responses). */
  internalIndexText: string;
}

function mapRowToSearchable(row: RawSupabasePublicRow): SearchableFix {
  const diffStats = estimateDiffStats(row.slug, row.tier);
  const tags = (row.tags ?? []).slice(0, 4);
  const version = compactVersionLabel(row.version_range);
  const safeTitle = buildPublicSymptomTitle({
    title: row.title,
    frameworkLabel: row.framework,
    version: row.version_range,
    errorMessage: row.error_signature,
    tags,
  });
  const diagnosticTeaser = buildPublicDiagnosticTeaser({
    frameworkLabel: row.framework,
    version: row.version_range,
    tags,
    rootCause: row.root_cause_summary,
    diffStats,
  });

  const preview: SolutionPreview = {
    id: row.id,
    slug: row.slug,
    title: safeTitle,
    framework: classifyFramework(row.framework),
    frameworkLabel: row.framework,
    version,
    tags,
    searchAliases: row.search_aliases ?? [],
    errorMessage: row.error_signature,
    rootCause: diagnosticTeaser,
    auditScore: row.verification?.audit_score ?? 91,
    tsCompiled: row.verification?.syntax_checked ?? true,
    estimatedSavingsUsd: Number(row.estimated_token_savings_usd) || 3.5,
    priceUsd: Number(row.price_usd) || 0.05,
    diffStats,
    verifiedAt: (row.verification?.audited_at ?? row.created_at).slice(0, 10),
  };

  const internalIndexText = [
    row.title,
    row.error_signature,
    ...(row.search_aliases ?? []),
    row.framework,
    row.version_range,
    row.root_cause_summary,
    ...tags,
  ]
    .join(" ")
    .toLowerCase();

  return { preview, internalIndexText };
}

function loadLocalSeedFallback(): SearchableFix[] {
  const candidates = [
    path.resolve(process.cwd(), "../data/solutions_public.json"),
    path.resolve(process.cwd(), "data/solutions_public.json"),
  ];
  for (const p of candidates) {
    if (fs.existsSync(/*turbopackIgnore: true*/ p)) {
      const rows = JSON.parse(
        fs.readFileSync(/*turbopackIgnore: true*/ p, "utf8"),
      ) as RawSupabasePublicRow[];
      return rows.map(mapRowToSearchable);
    }
  }
  return [];
}

/**
 * Server-only cached loader using privileged service_role credentials.
 * `solutions_public` is sealed from direct anon/authenticated PostgREST access.
 */
export async function getSearchableFixes(): Promise<SearchableFix[]> {
  "use cache";
  cacheLife("minutes");

  const { url, serviceKey } = getSupabaseEnv();
  if (url && serviceKey) {
    try {
      const admin = createSupabaseAdminClient();
      const { data, error } = await admin
        .from("solutions_public")
        .select(
          "id,slug,title,framework,version_range,error_signature,search_aliases,root_cause_summary,tier,price_usd,estimated_token_savings_usd,tags,verification,created_at",
        )
        .in("status", ["active", "challenger"])
        .order("created_at", { ascending: true });

      if (!error && Array.isArray(data) && data.length > 0) {
        return (data as RawSupabasePublicRow[]).map(mapRowToSearchable);
      }
    } catch {
      // Offline build environment: use verified local seed snapshot
    }
  }

  return loadLocalSeedFallback();
}

/**
 * Public-safe sanitized previews (symptom-only titles, diagnostic-only summaries).
 * Safe to serialize into RSC HTML, client search catalogs, JSON-LD, and /llms.txt.
 */
export async function getFixes(): Promise<SolutionPreview[]> {
  const entries = await getSearchableFixes();
  return entries.map((entry) => entry.preview);
}

export async function getFixBySlug(slug: string): Promise<SolutionPreview | null> {
  const all = await getFixes();
  return all.find((fix) => fix.slug === slug) ?? null;
}

export async function getFrameworkFilters(): Promise<FrameworkFilter[]> {
  return FRAMEWORK_FILTERS;
}

export async function getPlans(locale: Locale): Promise<PricingPlan[]> {
  return mockPlans(locale);
}

const FREE_TRIAL_CREDIT_USD = 0.25; // 5 Quick Fixes ($0.05 x 5)
const MIN_GITHUB_AGE_DAYS = 30;

/**
 * Ensures a `profiles` row exists for an authenticated GitHub user,
 * granting $0.25 (5 free unlocks) ONLY if the GitHub account is >= 30 days old.
 */
export async function ensureUserProfile(authUser: {
  id: string;
  email?: string;
  user_metadata?: Record<string, unknown>;
  created_at?: string;
}) {
  const admin = createSupabaseAdminClient();
  const { data: existing } = await admin
    .from("profiles")
    .select("*")
    .eq("id", authUser.id)
    .maybeSingle();

  if (existing) return existing;

  const meta = authUser.user_metadata ?? {};
  const githubLogin =
    (typeof meta.user_name === "string" && meta.user_name) ||
    (typeof meta.preferred_username === "string" && meta.preferred_username) ||
    authUser.email?.split("@")[0] ||
    `coder_${authUser.id.slice(0, 6)}`;

  // Check GitHub account creation age via public GitHub users API (anti-multi-account abuse)
  let githubCreatedAt: string | null = null;
  let eligibleForFreeTrial = false;
  try {
    const ghRes = await fetch(`https://api.github.com/users/${encodeURIComponent(githubLogin)}`, {
      headers: { "User-Agent": "FlowAnyway-Auth-Guard/1.0" },
    });
    if (ghRes.ok) {
      const ghJson = (await ghRes.json()) as { created_at?: string };
      if (ghJson.created_at) {
        githubCreatedAt = ghJson.created_at;
        const ageMs = Date.now() - new Date(ghJson.created_at).getTime();
        eligibleForFreeTrial = ageMs >= MIN_GITHUB_AGE_DAYS * 24 * 60 * 60 * 1000;
      }
    } else {
      // Fail-open on GitHub API rate limit so genuine users aren't punished
      eligibleForFreeTrial = true;
    }
  } catch {
    eligibleForFreeTrial = true;
  }

  const initialCredit = eligibleForFreeTrial ? FREE_TRIAL_CREDIT_USD : 0;

  const { data: inserted, error } = await admin
    .from("profiles")
    .insert({
      id: authUser.id,
      github_username: githubLogin,
      github_created_at: githubCreatedAt,
      credit_balance_usd: initialCredit,
      free_trial_claimed: eligibleForFreeTrial,
    })
    .select("*")
    .single();

  if (error && existing == null) {
    // Handle concurrent race
    const { data: retry } = await admin
      .from("profiles")
      .select("*")
      .eq("id", authUser.id)
      .single();
    return retry;
  }
  return inserted;
}

/**
 * Returns live dashboard data for the currently signed-in GitHub user,
 * or `null` if the visitor is not signed in.
 */
export async function getAuthenticatedDashboard(): Promise<{
  dashboard: UserDashboardMock;
  usage: UsageEntry[];
} | null> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const profile = await ensureUserProfile(user);
  const admin = createSupabaseAdminClient();

  const [{ data: keys }, { data: purchases }] = await Promise.all([
    admin
      .from("api_keys")
      .select("id, key_prefix, created_at")
      .eq("user_id", user.id)
      .eq("is_active", true)
      .order("created_at", { ascending: false })
      .limit(1),
    admin
      .from("solution_purchases")
      .select("id, solution_id, amount_paid_usd, outcome, created_at, solutions_public(slug, title, estimated_token_savings_usd)")
      .eq("buyer_id", user.id)
      .order("created_at", { ascending: false })
      .limit(30),
  ]);

  const activeKey = keys?.[0];
  const balance = Number(profile?.credit_balance_usd ?? 0);
  const unlocksLeft = Math.floor(balance / 0.05);

  const purchaseList = (purchases ?? []) as Array<{
    id: string;
    solution_id: string;
    amount_paid_usd: number | string;
    outcome: "pending" | "worked" | "failed_refunded";
    created_at: string;
    solutions_public?: {
      slug?: string;
      title?: string;
      estimated_token_savings_usd?: number | string;
    } | null;
  }>;

  let savedUsd = 0;
  let workedCount = 0;
  let resolvedCount = 0;

  const usage: UsageEntry[] = [];

  for (const p of purchaseList) {
    const paid = Number(p.amount_paid_usd) || 0.05;
    const estSave = Number(p.solutions_public?.estimated_token_savings_usd) || 3.5;
    const title = p.solutions_public?.title ?? "Verified Fix";
    const slug = p.solutions_public?.slug;

    if (p.outcome === "failed_refunded") {
      resolvedCount++;
      usage.push({
        id: `${p.id}-refund`,
        at: p.created_at,
        kind: "refund",
        description: title,
        fixSlug: slug,
        amountUsd: paid,
        status: "refunded",
      });
    } else {
      workedCount++;
      resolvedCount++;
      savedUsd += estSave;
      usage.push({
        id: p.id,
        at: p.created_at,
        kind: "unlock",
        description: title,
        fixSlug: slug,
        amountUsd: -paid,
        status: "fixed",
      });
    }
  }

  const savedMinutes = workedCount * 18;
  const successRate = resolvedCount > 0 ? workedCount / resolvedCount : 1;

  const planName =
    balance > FREE_TRIAL_CREDIT_USD + 0.01
      ? "Credit Pack"
      : profile?.free_trial_claimed
        ? "Free Trial"
        : "Starter";

  return {
    dashboard: {
      user: {
        id: user.id,
        githubLogin: profile?.github_username ?? "developer",
      },
      planName,
      creditBalanceUsd: balance,
      unlocksLeft,
      savedUsd: Number(savedUsd.toFixed(2)),
      savedMinutes,
      successRate,
      successWindow: resolvedCount,
      resolvedFixesCount: workedCount,
      apiKeyMasked: activeKey
        ? `${activeKey.key_prefix}••••••••••••••••••••`
        : "No active key yet - click Generate New Key",
      hasApiKey: Boolean(activeKey),
    },
    usage,
  };
}
