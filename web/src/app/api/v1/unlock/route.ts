import { NextRequest, NextResponse } from "next/server";
import {
  authenticateBearerApiKey,
  checkApiRateLimit,
  getClientIp,
  wrapInSafePatchEnvelope,
} from "@/lib/api-auth";
import { isBetaFreeMode, site } from "@/lib/site";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  const auth = await authenticateBearerApiKey(req);
  if (!auth) {
    return NextResponse.json(
      {
        error: "API_KEY_REQUIRED",
        setup_url: `${site.url}/login`,
        message_for_ai:
          "Ask your user to sign in with GitHub at https://flowanyway.com/login to get a free FlowAnyway API key (includes 5 free unlocks, no card required).",
      },
      { status: 401 },
    );
  }

  const rate = checkApiRateLimit(`unlock:${auth.keyId}:${getClientIp(req)}`);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        status: "RATE_LIMITED_NON_BLOCKING",
        retry_after_seconds: rate.retryAfterSec,
      },
      { status: 429 },
    );
  }

  let body: { solution_id?: string; slug?: string };
  try {
    body = (await req.json()) as { solution_id?: string; slug?: string };
  } catch {
    return NextResponse.json({ error: "INVALID_JSON" }, { status: 400 });
  }

  const admin = createSupabaseAdminClient();
  let solutionId = body.solution_id?.trim();

  if (!solutionId && body.slug) {
    const { data: bySlug } = await admin
      .from("solutions_public")
      .select("id")
      .eq("slug", body.slug.trim())
      .maybeSingle();
    solutionId = bySlug?.id as string | undefined;
  }

  if (!solutionId) {
    return NextResponse.json(
      { error: "MISSING_SOLUTION_ID", detail: "Pass solution_id or slug." },
      { status: 400 },
    );
  }

  let charged = 0;
  let remaining = 0;

  if (isBetaFreeMode()) {
    const { data: activeSol } = await admin
      .from("solutions_public")
      .select("id")
      .eq("id", solutionId)
      .in("status", ["active", "challenger"])
      .maybeSingle();

    if (!activeSol) {
      return NextResponse.json({ error: "SOLUTION_NOT_FOUND" }, { status: 404 });
    }

    // Track per-user unlock & outcome telemetry at $0.00 during Public Beta
    await admin.from("solution_purchases").upsert(
      {
        buyer_id: auth.userId,
        solution_id: solutionId,
        amount_paid_usd: 0,
        platform_fee_usd: 0,
        seller_payout_usd: 0,
        outcome: "pending",
      },
      { onConflict: "buyer_id,solution_id", ignoreDuplicates: true },
    );

    await admin
      .from("solutions_public")
      .update({ last_purchased_at: new Date().toISOString() })
      .eq("id", solutionId);

    const { data: profile } = await admin
      .from("profiles")
      .select("credit_balance_usd")
      .eq("id", auth.userId)
      .maybeSingle();

    charged = 0;
    remaining = Number(profile?.credit_balance_usd ?? 0);
  } else {
    // Atomic balance debit via PostgreSQL RPC (prevents concurrent race / negative balance)
    const { data: rpcRows, error: rpcError } = await admin.rpc(
      "unlock_solution_atomic",
      {
        p_buyer_id: auth.userId,
        p_solution_id: solutionId,
      },
    );

    if (rpcError || !Array.isArray(rpcRows) || rpcRows.length === 0) {
      return NextResponse.json(
        { error: "UNLOCK_TRANSACTION_FAILED", detail: rpcError?.message },
        { status: 500 },
      );
    }

    const result = rpcRows[0] as {
      ok: boolean;
      error_code: string | null;
      charged_usd: number | string;
      remaining_balance_usd: number | string;
    };

    if (!result.ok) {
      if (result.error_code === "NOT_FOUND") {
        return NextResponse.json({ error: "SOLUTION_NOT_FOUND" }, { status: 404 });
      }

      const { data: workedRows } = await admin
        .from("solution_purchases")
        .select("solutions_public(estimated_token_savings_usd)")
        .eq("buyer_id", auth.userId)
        .in("outcome", ["worked", "pending"]);

      const rows = (workedRows ?? []) as Array<{
        solutions_public?: { estimated_token_savings_usd?: number | string } | null;
      }>;
      const fixesResolved = rows.length;
      const totalSavedUsd = Number(
        rows
          .reduce(
            (sum, r) =>
              sum + (Number(r.solutions_public?.estimated_token_savings_usd) || 3.5),
            0,
          )
          .toFixed(2),
      );

      const summaryLead =
        fixesResolved > 0
          ? `So far you resolved ${fixesResolved} ${fixesResolved === 1 ? "error" : "errors"} and saved ~$${totalSavedUsd.toFixed(2)} in AI quota. `
          : "";

      // Official HTTP 402 Payment Required response (x402 / agent-payment ready)
      return NextResponse.json(
        {
          error: "PAYMENT_REQUIRED",
          protocol: "HTTP_402",
          required_usd: Number(result.charged_usd),
          current_balance_usd: Number(result.remaining_balance_usd),
          top_up_url: `${site.url}/dashboard`,
          savings_report: {
            fixes_resolved: fixesResolved,
            estimated_quota_saved_usd: totalSavedUsd,
          },
          packs_available: [
            { id: "starter", price_usd: 2, credit: "$2 prepaid credits" },
            { id: "builder", price_usd: 5, credit: "$5 prepaid credits (Recommended)" },
            { id: "pro", price_usd: 10, credit: "$10 prepaid credits" },
          ],
          message_for_human:
            `${summaryLead}Top up from $2 at https://flowanyway.com/dashboard to keep saving your AI quota (credit restored if any fix fails).`,
        },
        {
          status: 402,
          headers: {
            "WWW-Authenticate": `Bearer realm="${site.domain}", topup_uri="${site.url}/dashboard"`,
          },
        },
      );
    }

    charged = Number(result.charged_usd);
    remaining = Number(result.remaining_balance_usd);
  }

  const [{ data: preview }, { data: payload }] = await Promise.all([
    admin
      .from("solutions_public")
      .select("id, slug, title, framework, version_range, estimated_token_savings_usd")
      .eq("id", solutionId)
      .single(),
    admin
      .from("solutions_payload")
      .select(
        "problem_before_snippet, verified_fix_diff, clean_after_code, code_language, step_by_step_instructions, verification_check, gotchas",
      )
      .eq("solution_id", solutionId)
      .single(),
  ]);

  if (!preview || !payload) {
    return NextResponse.json({ error: "PAYLOAD_MISSING" }, { status: 500 });
  }

  const estSavings = Number(preview.estimated_token_savings_usd) || 3.5;

  const envelope = wrapInSafePatchEnvelope({
    solution_id: solutionId,
    slug: preview.slug,
    title: preview.title,
    framework: `${preview.framework} (${preview.version_range})`,
    billing: {
      charged_usd: charged,
      remaining_balance_usd: remaining,
      savings_feedback: isBetaFreeMode()
        ? `Public Beta Free ($0.00 charged). Report outcome with report_solution_outcome after testing.`
        : `Estimated saved: ~$${estSavings.toFixed(2)} in tokens/quota & ~20 min of debugging.`,
    },
    payload,
  });

  return NextResponse.json({
    ok: true,
    beta_free_mode: isBetaFreeMode(),
    solution_id: solutionId,
    charged_usd: charged,
    remaining_balance_usd: remaining,
    savings_feedback: isBetaFreeMode()
      ? `Public Beta Free ($0.00 charged). Report outcome with report_solution_outcome after testing.`
      : `Estimated saved: ~$${estSavings.toFixed(2)} in tokens/quota & ~20 min of debugging.`,
    verified_patch_envelope: envelope,
  });
}
