import { NextRequest, NextResponse } from "next/server";
import {
  authenticateBearerApiKey,
  checkApiRateLimit,
  getClientIp,
} from "@/lib/api-auth";
import { getSearchableFixes, type SearchableFix } from "@/lib/data";
import { redactSensitiveText } from "@/lib/preview-guard";
import { isBetaFreeMode } from "@/lib/site";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

const CONFIDENCE_UNLOCK_CUTOFF = 0.75;

function scoreServerMatch(
  query: string,
  frameworkFilter: string | undefined,
  entry: SearchableFix,
): number {
  const fix = entry.preview;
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

  const aliases = entry.searchAliases;
  const haystack = entry.internalIndexText;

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

  const [entries, authInfo] = await Promise.all([
    getSearchableFixes(),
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

  const ranked = entries
    .map((entry) => ({
      fix: entry.preview,
      confidence: scoreServerMatch(errorQuery, body.framework, entry),
    }))
    .filter((item) => item.confidence >= 0.35)
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, 5);

  const topMatch = ranked[0];
  const topConfidence = topMatch?.confidence ?? 0;
  const hasHighConfidenceMatch = topConfidence >= CONFIDENCE_UNLOCK_CUTOFF;

  // Record scrubbed search telemetry (especially misses) for data-driven catalog expansion
  try {
    const admin = createSupabaseAdminClient();
    await admin.from("search_logs").insert({
      query_sanitized: redactSensitiveText(errorQuery, 500),
      framework_filter: body.framework
        ? redactSensitiveText(body.framework, 80)
        : null,
      matches_count: ranked.length,
      top_confidence: topConfidence,
      top_solution_slug: topMatch?.fix.slug ?? null,
      is_miss: !hasHighConfidenceMatch,
      user_id: authInfo?.userId ?? null,
    });
  } catch {
    // Non-blocking: never fail or stall agent search if telemetry table is unavailable
  }

  const betaFree = isBetaFreeMode();

  return NextResponse.json({
    beta_free_mode: betaFree,
    matches_count: ranked.length,
    match_status: hasHighConfidenceMatch
      ? "exact_match_available"
      : "no_exact_match",
    unlock_available: hasHighConfidenceMatch,
    confidence_cutoff_rule: CONFIDENCE_UNLOCK_CUTOFF,
    ...(creditBalanceUsd !== null
      ? { account_credit_balance_usd: creditBalanceUsd }
      : {}),
    free_previews: ranked.map(({ fix, confidence }) => ({
      solution_id: fix.id,
      slug: fix.slug,
      match_confidence: confidence,
      meets_unlock_threshold: confidence >= CONFIDENCE_UNLOCK_CUTOFF,
      title: fix.title,
      framework: `${fix.frameworkLabel} (${fix.version})`,
      error_signature: fix.errorMessage,
      diagnostic_summary: fix.rootCause,
      patch_scope: fix.diffStats,
      verification_score: `${fix.auditScore}/100`,
      ts_compiled: fix.tsCompiled,
      price_usd: betaFree ? 0 : fix.priceUsd,
      catalog_price_usd: fix.priceUsd,
      estimated_token_savings_usd: fix.estimatedSavingsUsd,
      preview_url: `https://flowanyway.com/fixes/${fix.slug}`,
    })),
  });
}
