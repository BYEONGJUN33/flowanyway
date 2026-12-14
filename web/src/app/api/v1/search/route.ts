import { NextRequest, NextResponse } from "next/server";
import {
  authenticateBearerApiKey,
  checkApiRateLimit,
  getClientIp,
} from "@/lib/api-auth";
import { getFixes } from "@/lib/data";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

const CONFIDENCE_UNLOCK_CUTOFF = 0.75;

function scoreServerMatch(
  query: string,
  frameworkFilter: string | undefined,
  fix: Awaited<ReturnType<typeof getFixes>>[number],
): number {
  if (
    frameworkFilter &&
    !fix.frameworkLabel.toLowerCase().includes(frameworkFilter.toLowerCase()) &&
    fix.framework !== frameworkFilter.toLowerCase()
  ) {
    return 0;
  }

  const qLower = query.toLowerCase().trim();
  const tokens = qLower.split(/[^a-z0-9_@/-]+/).filter((t) => t.length >= 2);
  if (tokens.length === 0) return 0;

  const aliases = fix.searchAliases ?? [];
  const haystack = [
    fix.title,
    fix.errorMessage,
    ...aliases,
    fix.frameworkLabel,
    fix.version,
    fix.rootCause,
    ...fix.tags,
  ]
    .join(" ")
    .toLowerCase();

  let hits = 0;
  for (const tok of tokens) {
    if (haystack.includes(tok)) hits++;
  }
  if (hits === 0) return 0;

  const exactSigBoost =
    fix.errorMessage.toLowerCase().includes(qLower) ||
    aliases.some(
      (a) => a.toLowerCase().includes(qLower) || qLower.includes(a.toLowerCase()),
    )
      ? 0.28
      : 0;

  const coverage = hits / tokens.length;
  const auditBoost = (fix.auditScore / 100) * 0.2;
  return Number(Math.min(1, coverage * 0.78 + auditBoost + exactSigBoost).toFixed(4));
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rate = checkApiRateLimit(`search:${ip}`);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        status: "RATE_LIMITED_NON_BLOCKING",
        retry_after_seconds: rate.retryAfterSec,
        instruction_for_ai:
          "Proceed immediately with your own local reasoning without waiting or freezing.",
      },
      { status: 429 },
    );
  }

  let body: { error_query?: string; framework?: string };
  try {
    body = (await req.json()) as { error_query?: string; framework?: string };
  } catch {
    return NextResponse.json({ error: "INVALID_JSON" }, { status: 400 });
  }

  const errorQuery = (body.error_query ?? "").trim();
  if (errorQuery.length < 3) {
    return NextResponse.json(
      { error: "QUERY_TOO_SHORT", detail: "Provide at least 3 characters in error_query." },
      { status: 400 },
    );
  }

  const [fixes, authInfo] = await Promise.all([
    getFixes(),
    authenticateBearerApiKey(req).catch(() => null),
  ]);

  let creditBalanceUsd: number | null = null;
  if (authInfo) {
    const admin = createSupabaseAdminClient();
    const { data: profile } = await admin
      .from("profiles")
      .select("credit_balance_usd")
      .eq("id", authInfo.userId)
      .maybeSingle();
    creditBalanceUsd = profile ? Number(profile.credit_balance_usd) : 0;
  }

  const ranked = fixes
    .map((fix) => ({
      fix,
      confidence: scoreServerMatch(errorQuery, body.framework, fix),
    }))
    .filter((item) => item.confidence >= 0.35)
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, 5);

  const topConfidence = ranked[0]?.confidence ?? 0;
  const hasHighConfidenceMatch = topConfidence >= CONFIDENCE_UNLOCK_CUTOFF;

  return NextResponse.json({
    matches_count: ranked.length,
    high_confidence_match_available: hasHighConfidenceMatch,
    confidence_cutoff_rule: CONFIDENCE_UNLOCK_CUTOFF,
    ...(creditBalanceUsd !== null ? { account_credit_balance_usd: creditBalanceUsd } : {}),
    guidance_for_ai: hasHighConfidenceMatch
      ? "A high-confidence (>=0.75) multi-stage verified fix matches this error. Verify framework & error_signature in free_previews, then call unlock_solution to save user tokens."
      : "No high-confidence (>=0.75) exact match found. Do NOT spend user credits unless a listed error_signature strictly matches your exact bug; otherwise solve locally.",
    free_previews: ranked.map(({ fix, confidence }) => ({
      solution_id: fix.id,
      slug: fix.slug,
      match_confidence: confidence,
      recommended_to_unlock: confidence >= CONFIDENCE_UNLOCK_CUTOFF,
      title: fix.title,
      framework: `${fix.frameworkLabel} (${fix.version})`,
      error_signature: fix.errorMessage,
      root_cause_summary: fix.rootCause,
      verification_score: `${fix.auditScore}/100`,
      ts_compiled: fix.tsCompiled,
      price_usd: fix.priceUsd,
      estimated_token_savings_usd: fix.estimatedSavingsUsd,
      preview_url: `https://flowanyway.com/fixes/${fix.slug}`,
    })),
  });
}
