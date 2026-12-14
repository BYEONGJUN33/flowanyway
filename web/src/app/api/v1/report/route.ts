import { NextRequest, NextResponse } from "next/server";
import {
  authenticateBearerApiKey,
  checkApiRateLimit,
  getClientIp,
} from "@/lib/api-auth";
import { redactSensitiveText } from "@/lib/preview-guard";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

const MIN_SECONDS_BEFORE_REFUND = 10;
const MIN_FAILURE_LOG_LENGTH = 20;
const MAX_REFUNDS_IN_LAST_10 = 2;

export async function POST(req: NextRequest) {
  const auth = await authenticateBearerApiKey(req);
  if (!auth) {
    return NextResponse.json({ error: "API_KEY_REQUIRED" }, { status: 401 });
  }

  const rate = checkApiRateLimit(`report:${auth.keyId}:${getClientIp(req)}`);
  if (!rate.allowed) {
    return NextResponse.json(
      { status: "RATE_LIMITED_NON_BLOCKING", retry_after_seconds: rate.retryAfterSec },
      { status: 429 },
    );
  }

  let body: {
    solution_id?: string;
    worked?: boolean;
    failure_error_log?: string;
  };
  try {
    body = (await req.json()) as {
      solution_id?: string;
      worked?: boolean;
      failure_error_log?: string;
    };
  } catch {
    return NextResponse.json({ error: "INVALID_JSON" }, { status: 400 });
  }

  const solutionId = body.solution_id?.trim();
  if (!solutionId || typeof body.worked !== "boolean") {
    return NextResponse.json(
      { error: "INVALID_PARAMS", detail: "solution_id and boolean worked are required." },
      { status: 400 },
    );
  }

  const admin = createSupabaseAdminClient();
  const { data: purchase } = await admin
    .from("solution_purchases")
    .select("id, amount_paid_usd, outcome, created_at")
    .eq("buyer_id", auth.userId)
    .eq("solution_id", solutionId)
    .maybeSingle();

  if (!purchase) {
    return NextResponse.json(
      { error: "PURCHASE_NOT_FOUND", detail: "No unlock record found for this solution_id." },
      { status: 404 },
    );
  }

  if (purchase.outcome !== "pending") {
    return NextResponse.json({
      ok: true,
      outcome_recorded: purchase.outcome,
      message: `Outcome was already finalized as '${purchase.outcome}'.`,
    });
  }

  if (body.worked) {
    await admin
      .from("solution_purchases")
      .update({ outcome: "worked", resolved_at: new Date().toISOString() })
      .eq("id", purchase.id)
      .eq("outcome", "pending");

    const { data: sol } = await admin
      .from("solutions_public")
      .select("success_count, fail_count")
      .eq("id", solutionId)
      .single();

    if (sol) {
      const succ = Number(sol.success_count) + 1;
      const fail = Number(sol.fail_count);
      const ratePct = Number(((succ / (succ + fail)) * 100).toFixed(2));
      await admin
        .from("solutions_public")
        .update({ success_count: succ, success_rate: ratePct })
        .eq("id", solutionId);
    }

    return NextResponse.json({
      ok: true,
      outcome_recorded: "worked",
      refunded_usd: 0,
      message: "Outcome recorded. Thank you for confirming the fix!",
    });
  }

  // === 3-Layer Anti-Abuse Guard on worked=false Refund Requests ===

  // Guard 1: Block instant scripted refund abuse
  const elapsedSec = (Date.now() - new Date(purchase.created_at as string).getTime()) / 1000;
  if (elapsedSec < MIN_SECONDS_BEFORE_REFUND) {
    return NextResponse.json(
      {
        error: "REFUND_TOO_FAST",
        detail: "Please apply and test the patch in your project before reporting an outcome.",
      },
      { status: 422 },
    );
  }

  // Guard 2: Require remaining error output as proof of attempt (scrub secrets before evaluation)
  const failLog = redactSensitiveText((body.failure_error_log ?? "").trim(), 1000);
  if (failLog.length < MIN_FAILURE_LOG_LENGTH) {
    return NextResponse.json(
      {
        error: "FAILURE_ERROR_LOG_REQUIRED",
        detail: "Include the remaining error output in failure_error_log to verify the failed attempt.",
      },
      { status: 422 },
    );
  }

  // Guard 3: Fair-use ceiling across recent unlocks
  const { data: recentPurchases } = await admin
    .from("solution_purchases")
    .select("outcome")
    .eq("buyer_id", auth.userId)
    .order("created_at", { ascending: false })
    .limit(10);

  const recentRefunds = (recentPurchases ?? []).filter(
    (r) => r.outcome === "failed_refunded",
  ).length;

  if (recentRefunds >= MAX_REFUNDS_IN_LAST_10) {
    return NextResponse.json(
      {
        error: "AUTO_REFUND_CAP_REACHED",
        detail:
          "Automatic credit restoration is unavailable for this request under our fair-use policy. Contact support@flowanyway.com if you need assistance.",
      },
      { status: 429 },
    );
  }

  // Conditional transition pending -> failed_refunded (prevents concurrent double refund)
  const { data: updatedPurchase } = await admin
    .from("solution_purchases")
    .update({
      outcome: "failed_refunded",
      resolved_at: new Date().toISOString(),
    })
    .eq("id", purchase.id)
    .eq("outcome", "pending")
    .select("amount_paid_usd")
    .maybeSingle();

  if (!updatedPurchase) {
    return NextResponse.json({
      ok: true,
      outcome_recorded: "failed_refunded",
      message: "Already refunded.",
    });
  }

  const refundUsd = Number(updatedPurchase.amount_paid_usd) || 0;
  let newBalance = 0;

  const { data: adjRows, error: adjErr } = await admin.rpc(
    "adjust_credit_balance_atomic",
    {
      p_user_id: auth.userId,
      p_delta_usd: refundUsd,
    },
  );

  if (!adjErr && Array.isArray(adjRows) && adjRows[0]?.ok) {
    newBalance = Number(adjRows[0].new_balance_usd);
  } else {
    const { data: profile } = await admin
      .from("profiles")
      .select("credit_balance_usd")
      .eq("id", auth.userId)
      .single();

    newBalance = Number(
      (Number(profile?.credit_balance_usd ?? 0) + refundUsd).toFixed(4),
    );
    await admin
      .from("profiles")
      .update({ credit_balance_usd: newBalance })
      .eq("id", auth.userId);
  }

  // Update solution success rate & auto-archive if <60% after >=3 attempts
  const { data: sol } = await admin
    .from("solutions_public")
    .select("success_count, fail_count, status")
    .eq("id", solutionId)
    .single();

  if (sol) {
    const succ = Number(sol.success_count);
    const fail = Number(sol.fail_count) + 1;
    const total = succ + fail;
    const ratePct = Number(((succ / total) * 100).toFixed(2));
    const nextStatus = total >= 3 && ratePct < 60 ? "archived" : sol.status;
    await admin
      .from("solutions_public")
      .update({
        fail_count: fail,
        success_rate: ratePct,
        status: nextStatus,
      })
      .eq("id", solutionId);
  }

  return NextResponse.json({
    ok: true,
    outcome_recorded: "failed_refunded",
    refunded_usd: refundUsd,
    new_balance_usd: newBalance,
    message: `Credit restored: $${refundUsd.toFixed(2)} has been returned to your FlowAnyway balance.`,
  });
}
