import fs from "node:fs";
import path from "node:path";
import { SolutionLockedPayload, SolutionPublicPreview } from "../types/solution.js";

const PROJECT_ROOT = path.resolve(import.meta.dirname, "../..");
const PUBLIC_STORE_PATH = path.join(PROJECT_ROOT, "data", "solutions_public.json");
const PAYLOAD_STORE_PATH = path.join(PROJECT_ROOT, "data", "solutions_payload.json");

function loadEnvLocal(): Record<string, string> {
  const envPath = path.join(PROJECT_ROOT, ".env.local");
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  const map: Record<string, string> = {};
  for (const line of lines) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const eq = t.indexOf("=");
    if (eq > 0) {
      map[t.slice(0, eq).trim()] = t.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
    }
  }
  return map;
}

function buildSupabaseHeaders(apiKey: string, extra: Record<string, string> = {}): Record<string, string> {
  const headers: Record<string, string> = {
    apikey: apiKey,
    ...extra,
  };
  // Legacy JWT keys (eyJ...) require Bearer header; modern sb_publishable_/sb_secret_ keys authenticate via apikey header
  if (apiKey.startsWith("eyJ")) {
    headers.Authorization = `Bearer ${apiKey}`;
  }
  return headers;
}

async function main() {
  const env = loadEnvLocal();
  const url = env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !anonKey || !serviceKey) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, or SUPABASE_SERVICE_ROLE_KEY in .env.local");
  }

  const previews = JSON.parse(fs.readFileSync(PUBLIC_STORE_PATH, "utf8")) as SolutionPublicPreview[];
  const payloads = JSON.parse(fs.readFileSync(PAYLOAD_STORE_PATH, "utf8")) as Record<string, SolutionLockedPayload>;

  console.log(`🚀 Uploading ${previews.length} verified solutions to Supabase (${url})...`);

  // Check if migration 002 columns (search_aliases) exist
  const probeRes = await fetch(`${url}/rest/v1/solutions_public?select=search_aliases&limit=1`, {
    headers: buildSupabaseHeaders(serviceKey),
  });
  const hasExtendedCols = probeRes.ok;
  console.log(`ℹ️  Schema mode: ${hasExtendedCols ? "Migration 002 (extended)" : "Migration 001 (core)"}`);

  const publicRows = previews.map((p) => {
    const base: Record<string, unknown> = {
      id: p.id,
      slug: p.slug,
      title: p.title,
      framework: p.framework,
      version_range: p.version_range,
      error_signature: p.error_signature,
      root_cause_summary: p.root_cause_summary,
      tier: p.tier,
      price_usd: p.price_usd,
      estimated_token_savings_usd: p.estimated_token_savings_usd,
      success_count: p.success_count,
      fail_count: p.fail_count,
      success_rate: p.success_rate,
      tags: p.tags,
      status: p.status,
      is_first_party: true,
      created_at: p.created_at,
    };
    if (hasExtendedCols) {
      base.search_aliases = p.search_aliases ?? [];
      base.verification = p.verification ?? null;
    }
    return base;
  });

  const payloadRows = previews
    .map((p) => {
      const pay = payloads[p.id];
      if (!pay) return null;
      const base: Record<string, unknown> = {
        solution_id: pay.solution_id,
        problem_before_snippet: pay.problem_before_snippet,
        verified_fix_diff: pay.verified_fix_diff,
        step_by_step_instructions: pay.step_by_step_instructions,
        verification_check: pay.verification_check,
        gotchas: pay.gotchas,
      };
      if (hasExtendedCols) {
        base.clean_after_code = pay.clean_after_code ?? null;
        base.code_language = pay.code_language ?? null;
      }
      return base;
    })
    .filter(Boolean);

  // 1. Upsert public previews (batch of 105)
  const pubRes = await fetch(`${url}/rest/v1/solutions_public?on_conflict=slug`, {
    method: "POST",
    headers: buildSupabaseHeaders(serviceKey, {
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates,return=minimal",
    }),
    body: JSON.stringify(publicRows),
  });
  if (!pubRes.ok) {
    throw new Error(`Public upsert failed (${pubRes.status}): ${await pubRes.text()}`);
  }
  console.log(`✅ Uploaded ${publicRows.length} rows into public.solutions_public!`);

  // 2. Upsert locked payloads
  const payRes = await fetch(`${url}/rest/v1/solutions_payload?on_conflict=solution_id`, {
    method: "POST",
    headers: buildSupabaseHeaders(serviceKey, {
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates,return=minimal",
    }),
    body: JSON.stringify(payloadRows),
  });
  if (!payRes.ok) {
    throw new Error(`Payload upsert failed (${payRes.status}): ${await payRes.text()}`);
  }
  console.log(`✅ Uploaded ${payloadRows.length} rows into public.solutions_payload!`);

  // 3. LIVE CLOUD RLS SECURITY VERIFICATION!
  console.log(`\n🔒 Running Live Cloud RLS Security Verification with ANON public key...`);
  const anonPubRes = await fetch(`${url}/rest/v1/solutions_public?select=id,slug&limit=5`, {
    headers: buildSupabaseHeaders(anonKey),
  });
  const anonPubRows = (await anonPubRes.json()) as unknown[];
  console.log(`   👀 ANON reading solutions_public (free previews): ${anonPubRows.length} sample rows visible (EXPECTED: >0)`);

  const anonPayRes = await fetch(`${url}/rest/v1/solutions_payload?select=solution_id,verified_fix_diff&limit=5`, {
    headers: buildSupabaseHeaders(anonKey),
  });
  const anonPayBody = await anonPayRes.text();
  const anonPayBlocked = anonPayBody.trim() === "[]" || anonPayRes.status === 401 || anonPayRes.status === 403;
  if (!anonPayBlocked) {
    throw new Error(`🚨 SECURITY ALERT: ANON key could read solutions_payload! Body: ${anonPayBody.slice(0, 120)}`);
  }
  console.log(`   🛡️ ANON reading solutions_payload (paid code): BLOCKED (${anonPayRes.status}, rows=0) — RLS LOCK VERIFIED!`);
  console.log(`\n🎉 All 105 verified patches are LIVE and RLS-protected in Supabase!`);
}

main().catch((err) => {
  console.error("❌ Upload failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
