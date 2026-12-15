import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

const TIMESTAMP_TOLERANCE_SECONDS = 300; // 5 minutes anti-replay window

/**
 * Verifies Polar.sh Standard Webhooks signature:
 * Headers: `webhook-id`, `webhook-timestamp`, `webhook-signature` ("v1,<base64> ...")
 */
function verifyPolarStandardWebhook(
  rawBody: string,
  headers: Headers,
  rawSecret: string,
): { valid: boolean; webhookId: string } {
  const webhookId = headers.get("webhook-id") ?? "";
  const webhookTimestamp = headers.get("webhook-timestamp") ?? "";
  const webhookSignature = headers.get("webhook-signature") ?? "";

  if (!webhookId || !webhookTimestamp || !webhookSignature || !rawSecret) {
    return { valid: false, webhookId };
  }

  const tsNum = Number(webhookTimestamp);
  if (!Number.isFinite(tsNum)) return { valid: false, webhookId };

  const nowSec = Math.floor(Date.now() / 1000);
  if (Math.abs(nowSec - tsNum) > TIMESTAMP_TOLERANCE_SECONDS) {
    return { valid: false, webhookId };
  }

  // Polar secrets may start with "polar_whs_" or "whsec_" (base64) or raw utf8 secret
  const keyBytes = rawSecret.startsWith("whsec_")
    ? Buffer.from(rawSecret.slice("whsec_".length), "base64")
    : Buffer.from(rawSecret, "utf8");

  const signedPayload = `${webhookId}.${webhookTimestamp}.${rawBody}`;
  const expectedBase64 = crypto
    .createHmac("sha256", keyBytes)
    .update(signedPayload, "utf8")
    .digest("base64");
  const expectedBuf = Buffer.from(expectedBase64, "base64");

  const signatures = webhookSignature.split(/\s+/);
  for (const entry of signatures) {
    const [version, sigB64] = entry.split(",", 2);
    if (version !== "v1" || !sigB64) continue;
    const candidateBuf = Buffer.from(sigB64, "base64");
    if (
      candidateBuf.length === expectedBuf.length &&
      crypto.timingSafeEqual(candidateBuf, expectedBuf)
    ) {
      return { valid: true, webhookId };
    }
  }

  return { valid: false, webhookId };
}

export async function POST(req: NextRequest) {
  const secret = process.env.POLAR_WEBHOOK_SECRET?.trim() ?? "";
  if (!secret) {
    return NextResponse.json(
      { error: "WEBHOOK_SECRET_NOT_CONFIGURED" },
      { status: 503 },
    );
  }

  const rawBody = await req.text();
  const { valid, webhookId } = verifyPolarStandardWebhook(
    rawBody,
    req.headers,
    secret,
  );

  if (!valid) {
    return NextResponse.json({ error: "INVALID_SIGNATURE" }, { status: 401 });
  }

  const event = JSON.parse(rawBody) as {
    type?: string;
    data?: {
      amount?: number;
      total_amount?: number;
      metadata?: {
        user_id?: string;
        credit_usd?: string;
      };
    };
  };

  const isPaid = event.type === "order.paid";
  const isRefunded = event.type === "order.refunded";

  if (!isPaid && !isRefunded) {
    return NextResponse.json({ received: true, ignored_type: event.type });
  }

  const userId = event.data?.metadata?.user_id;
  const metaCredit = Number(event.data?.metadata?.credit_usd ?? 0);
  const fallbackCents = Number(event.data?.total_amount ?? event.data?.amount ?? 0);
  const grossCreditUsd = metaCredit > 0 ? metaCredit : fallbackCents / 100;

  if (!userId || grossCreditUsd <= 0) {
    return NextResponse.json({ error: "MISSING_METADATA" }, { status: 400 });
  }

  const deltaUsd = isRefunded ? -grossCreditUsd : grossCreditUsd;
  const admin = createSupabaseAdminClient();

  // Idempotency claim: insert webhook_id PK first; if duplicate (23505), return 200 immediately
  const { error: claimErr } = await admin
    .from("processed_webhook_events")
    .insert({
      webhook_id: webhookId,
      provider: "polar",
      event_type: event.type,
      user_id: userId,
      credited_usd: deltaUsd,
    });

  if (claimErr) {
    if (claimErr.code === "23505") {
      return NextResponse.json({ received: true, duplicate: true });
    }
    return NextResponse.json(
      { error: "IDEMPOTENCY_LOG_FAILED", detail: claimErr.message },
      { status: 500 },
    );
  }

  let updatedBalance = 0;
  const { data: adjRows, error: adjErr } = await admin.rpc(
    "adjust_credit_balance_atomic",
    {
      p_user_id: userId,
      p_delta_usd: deltaUsd,
    },
  );

  if (!adjErr && Array.isArray(adjRows) && adjRows[0]?.ok) {
    updatedBalance = Number(adjRows[0].new_balance_usd);
  } else {
    const { data: profile } = await admin
      .from("profiles")
      .select("credit_balance_usd")
      .eq("id", userId)
      .single();

    updatedBalance = Math.max(
      0,
      Number((Number(profile?.credit_balance_usd ?? 0) + deltaUsd).toFixed(4)),
    );

    await admin
      .from("profiles")
      .update({ credit_balance_usd: updatedBalance })
      .eq("id", userId);
  }

  return NextResponse.json({
    received: true,
    event_type: event.type,
    delta_usd: deltaUsd,
    new_balance_usd: updatedBalance,
  });
}
