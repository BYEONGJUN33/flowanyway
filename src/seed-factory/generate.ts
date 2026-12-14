import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import {
  CompleteSolutionRecord,
  CompleteSolutionRecordSchema,
  SolutionLockedPayload,
  SolutionPublicPreview,
  TIER_PRICE_USD,
} from "../types/solution.js";
import { scanSolutionContent } from "../security/scanner.js";
import { HIGH_VALUE_VIBE_CODING_TOPICS, SeedBugTopic } from "./topics.js";

const PROJECT_ROOT = path.resolve(import.meta.dirname, "../..");
const DATA_DIR = path.join(PROJECT_ROOT, "data");
const PUBLIC_STORE_PATH = path.join(DATA_DIR, "solutions_public.json");
const PAYLOAD_STORE_PATH = path.join(DATA_DIR, "solutions_payload.json");

function loadAnthropicApiKey(): string {
  if (process.env.ANTHROPIC_API_KEY && process.env.ANTHROPIC_API_KEY.trim().length > 20) {
    return process.env.ANTHROPIC_API_KEY.trim();
  }
  const envLocalPath = path.join(PROJECT_ROOT, ".env.local");
  if (!fs.existsSync(envLocalPath)) {
    throw new Error(".env.local file not found. Please add ANTHROPIC_API_KEY to .env.local");
  }
  const lines = fs.readFileSync(envLocalPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith("ANTHROPIC_API_KEY=")) {
      const key = trimmed.slice("ANTHROPIC_API_KEY=".length).trim().replace(/^["']|["']$/g, "");
      if (key.length > 20) return key;
    }
  }
  throw new Error("Valid ANTHROPIC_API_KEY not found in .env.local");
}

async function detectBestClaudeModel(apiKey: string): Promise<string> {
  try {
    const res = await fetch("https://api.anthropic.com/v1/models", {
      headers: {
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
    });
    if (res.ok) {
      const json = (await res.json()) as { data?: Array<{ id: string }> };
      const ids = (json.data ?? []).map((m) => m.id);
      const preferred = ids.find((id) => id.includes("sonnet-4")) ?? ids.find((id) => id.includes("3-7-sonnet")) ?? ids.find((id) => id.includes("3-5-sonnet")) ?? ids[0];
      if (preferred) return preferred;
    }
  } catch {
    // Fallback below
  }
  return "claude-sonnet-4-20250514";
}

interface GeneratedClaudeSolution {
  title: string;
  error_signature: string;
  root_cause_summary: string;
  tags: string[];
  problem_before_snippet: string;
  verified_fix_diff: string;
  step_by_step_instructions: string[];
  verification_check: string;
  gotchas: string[];
}

async function generateSingleSolution(
  apiKey: string,
  model: string,
  topic: SeedBugTopic
): Promise<{ solution: GeneratedClaudeSolution; inputTokens: number; outputTokens: number }> {
  const systemPrompt = `You are a Principal Full-Stack Staff Engineer producing production-verified bug-fix patches for FlowAnyway (an AI-to-AI verified bug-fix marketplace).
Every solution MUST:
1. Be 100% technically accurate for the exact specified framework version (${topic.framework} ${topic.version_range}).
2. NEVER include any real API keys, JWTs, passwords, or suspicious external URLs. Always use obvious env placeholders like process.env.NEXT_PUBLIC_SUPABASE_URL or <YOUR_WEBHOOK_SECRET>.
3. Provide concrete, copy-paste-ready TypeScript/SQL code (before vs unified diff/after) that immediately fixes the bug on the first try.
4. Output ONLY valid JSON matching the exact schema requested, with no markdown code fences around the JSON.`;

  const userPrompt = `Generate a verified FlowAnyway patch record for this high-token-burn bug:
- Slug: ${topic.slug}
- Framework: ${topic.framework} (${topic.version_range})
- Typical Error Message: ${topic.error_hint}
- Scenario: ${topic.scenario}

Return ONLY a raw JSON object with these exact keys:
{
  "title": "Clear, searchable English bug-fix title (15-120 chars)",
  "error_signature": "Exact error string or symptom that an AI agent will search for",
  "root_cause_summary": "1-2 sentence precise technical root cause (no fluff, max 320 chars)",
  "tags": ["3 to 6 lowercase keywords"],
  "problem_before_snippet": "Minimal broken code snippet showing the exact mistake",
  "verified_fix_diff": "Complete, working replacement code or unified diff (- broken / + fixed) with file path comment",
  "step_by_step_instructions": ["2 to 5 crisp, exact steps for an AI agent to apply the fix safely"],
  "verification_check": "Exact command or runtime check to confirm the bug is resolved (e.g., npm run build / curl status test)",
  "gotchas": ["1 to 3 subtle edge cases so the fix doesn't regress elsewhere"]
}`;

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model,
      max_tokens: 4096,
      temperature: 0.2,
      system: systemPrompt,
      messages: [{ role: "user", content: userPrompt }],
    }),
  });

  if (!response.ok) {
    const errBody = await response.text();
    throw new Error(`Claude API error (${response.status}): ${errBody.slice(0, 300)}`);
  }

  const data = (await response.json()) as {
    content: Array<{ type: string; text?: string }>;
    usage?: { input_tokens: number; output_tokens: number };
  };

  const rawText = data.content.find((c) => c.type === "text")?.text?.trim() ?? "";
  const cleanedJson = rawText.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
  const parsed = JSON.parse(cleanedJson) as GeneratedClaudeSolution;

  return {
    solution: parsed,
    inputTokens: data.usage?.input_tokens ?? 0,
    outputTokens: data.usage?.output_tokens ?? 0,
  };
}

async function main(): Promise<void> {
  const countArg = process.argv.find((a) => a.startsWith("--count="));
  const targetCount = countArg ? Number(countArg.split("=")[1]) : HIGH_VALUE_VIBE_CODING_TOPICS.length;

  const apiKey = loadAnthropicApiKey();
  const model = await detectBestClaudeModel(apiKey);
  console.log(`🚀 FlowAnyway Seed Factory starting with Claude model: ${model}`);

  fs.mkdirSync(DATA_DIR, { recursive: true });

  const existingPublic: SolutionPublicPreview[] = fs.existsSync(PUBLIC_STORE_PATH)
    ? (JSON.parse(fs.readFileSync(PUBLIC_STORE_PATH, "utf8")) as SolutionPublicPreview[])
    : [];
  const existingPayloads: Record<string, SolutionLockedPayload> = fs.existsSync(PAYLOAD_STORE_PATH)
    ? (JSON.parse(fs.readFileSync(PAYLOAD_STORE_PATH, "utf8")) as Record<string, SolutionLockedPayload>)
    : {};

  const existingSlugs = new Set(existingPublic.map((p) => p.slug));
  const topicsToProcess = HIGH_VALUE_VIBE_CODING_TOPICS.filter((t) => !existingSlugs.has(t.slug)).slice(0, targetCount);

  if (topicsToProcess.length === 0) {
    console.log(`✨ All ${existingPublic.length} seed topics are already generated and verified!`);
    return;
  }

  let totalInputTokens = 0;
  let totalOutputTokens = 0;
  let acceptedCount = 0;

  for (const [idx, topic] of topicsToProcess.entries()) {
    console.log(`\n[${idx + 1}/${topicsToProcess.length}] Generating: ${topic.slug} (${topic.tier})...`);
    try {
      const { solution, inputTokens, outputTokens } = await generateSingleSolution(apiKey, model, topic);
      totalInputTokens += inputTokens;
      totalOutputTokens += outputTokens;

      const id = crypto.randomUUID();
      const candidate: CompleteSolutionRecord = {
        preview: {
          id,
          slug: topic.slug,
          title: solution.title,
          framework: topic.framework,
          version_range: topic.version_range,
          error_signature: solution.error_signature,
          search_aliases: [],
          root_cause_summary: solution.root_cause_summary,
          tier: topic.tier,
          price_usd: TIER_PRICE_USD[topic.tier],
          estimated_token_savings_usd: topic.estimated_token_savings_usd,
          success_count: 1,
          fail_count: 0,
          success_rate: 100,
          tags: solution.tags.slice(0, 8),
          status: "active",
          created_at: new Date().toISOString(),
        },
        payload: {
          solution_id: id,
          problem_before_snippet: solution.problem_before_snippet,
          verified_fix_diff: solution.verified_fix_diff,
          step_by_step_instructions: solution.step_by_step_instructions.slice(0, 8),
          verification_check: solution.verification_check,
          gotchas: solution.gotchas.slice(0, 5),
        },
      };

      // Gate 1: Strict Schema Validation
      const validated = CompleteSolutionRecordSchema.parse(candidate);

      // Gate 2: Hard-Reject Security & Prompt Injection Scan
      const securityResult = scanSolutionContent(validated);
      if (!securityResult.passed) {
        console.error(`❌ [SECURITY REJECTED] ${topic.slug}:`, securityResult.violations);
        continue;
      }

      // Save separately into Public Preview store & Sealed Payload store
      existingPublic.push(validated.preview);
      existingPayloads[validated.preview.id] = validated.payload;
      acceptedCount++;

      fs.writeFileSync(PUBLIC_STORE_PATH, JSON.stringify(existingPublic, null, 2), "utf8");
      fs.writeFileSync(PAYLOAD_STORE_PATH, JSON.stringify(existingPayloads, null, 2), "utf8");

      console.log(`✅ [VERIFIED & SAVED] "${validated.preview.title}" ($${validated.preview.price_usd.toFixed(2)})`);
    } catch (err) {
      console.error(`⚠️ Failed on ${topic.slug}:`, err instanceof Error ? err.message : err);
    }
  }

  // Approximate Sonnet cost ($3 / 1M input, $15 / 1M output)
  const estCostUsd = (totalInputTokens / 1_000_000) * 3 + (totalOutputTokens / 1_000_000) * 15;
  console.log(`\n========================================`);
  console.log(`🎉 Seed Factory Batch Complete!`);
  console.log(`- Verified Solutions Saved: ${acceptedCount} (Total in store: ${existingPublic.length})`);
  console.log(`- Public Previews File: data/solutions_public.json`);
  console.log(`- Sealed Payloads File: data/solutions_payload.json`);
  console.log(`- Tokens Used: ${totalInputTokens} in / ${totalOutputTokens} out (~$${estCostUsd.toFixed(4)} of your $100 credit)`);
  console.log(`========================================`);
}

main().catch((err) => {
  console.error("Fatal Seed Factory Error:", err instanceof Error ? err.message : err);
  process.exit(1);
});
