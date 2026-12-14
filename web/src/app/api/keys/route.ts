import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { ensureUserProfile } from "@/lib/data";
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
} from "@/lib/supabase/server";

export function generateApiKeyPair() {
  const randomPart = crypto.randomBytes(32).toString("base64url");
  const rawKey = `faw_live_${randomPart}`;
  const keyPrefix = rawKey.slice(0, 14);
  const keyHash = crypto.createHash("sha256").update(rawKey, "utf8").digest("hex");
  return { rawKey, keyPrefix, keyHash };
}

export async function POST() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  await ensureUserProfile(user);
  const admin = createSupabaseAdminClient();
  const { rawKey, keyPrefix, keyHash } = generateApiKeyPair();

  // Revoke previous active keys for clean 1-click key rotation
  await admin
    .from("api_keys")
    .update({ is_active: false })
    .eq("user_id", user.id)
    .eq("is_active", true);

  const { error } = await admin.from("api_keys").insert({
    user_id: user.id,
    key_prefix: keyPrefix,
    key_hash: keyHash,
    label: "MCP Key",
    is_active: true,
  });

  if (error) {
    return NextResponse.json(
      { error: "KEY_CREATE_FAILED", detail: error.message },
      { status: 500 },
    );
  }

  return NextResponse.json({
    rawKey,
    maskedKey: `${keyPrefix}••••••••••••••••••••`,
  });
}
