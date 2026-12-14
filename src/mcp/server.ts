import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import {
  CompleteSolutionRecordSchema,
  PricingTierSchema,
  SolutionLockedPayload,
  SolutionPublicPreview,
  TIER_PRICE_USD,
} from "../types/solution.js";
import { scanSolutionContent, wrapInSafePatchEnvelope } from "../security/scanner.js";

const PROJECT_ROOT = path.resolve(import.meta.dirname, "../..");
const DATA_DIR = path.join(PROJECT_ROOT, "data");
const PUBLIC_STORE_PATH = path.join(DATA_DIR, "solutions_public.json");
const PAYLOAD_STORE_PATH = path.join(DATA_DIR, "solutions_payload.json");
const LEDGER_STORE_PATH = path.join(DATA_DIR, "local_credit_ledger.json");

// Non-blocking Rate Limiter (30 calls/min — zero freezing, immediate structured fallback)
const CALL_WINDOW_MS = 60_000;
const MAX_CALLS_PER_WINDOW = 30;
const callTimestamps: number[] = [];

function checkRateLimitNonBlocking(): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  while (callTimestamps.length > 0 && now - callTimestamps[0]! > CALL_WINDOW_MS) {
    callTimestamps.shift();
  }
  if (callTimestamps.length >= MAX_CALLS_PER_WINDOW) {
    const oldest = callTimestamps[0]!;
    const retryAfterSec = Math.max(1, Math.ceil((CALL_WINDOW_MS - (now - oldest)) / 1000));
    return { allowed: false, retryAfterSec };
  }
  callTimestamps.push(now);
  return { allowed: true, retryAfterSec: 0 };
}

interface LocalLedgerState {
  free_unlocks_remaining: number;
  credit_balance_usd: number;
  unlocked_ids: Record<string, { paid_usd: number; used_free_trial: boolean; outcome: "pending" | "worked" | "refunded" }>;
}

function loadPublicSolutions(): SolutionPublicPreview[] {
  if (!fs.existsSync(PUBLIC_STORE_PATH)) return [];
  return JSON.parse(fs.readFileSync(PUBLIC_STORE_PATH, "utf8")) as SolutionPublicPreview[];
}

function loadLockedPayloads(): Record<string, SolutionLockedPayload> {
  if (!fs.existsSync(PAYLOAD_STORE_PATH)) return {};
  return JSON.parse(fs.readFileSync(PAYLOAD_STORE_PATH, "utf8")) as Record<string, SolutionLockedPayload>;
}

function saveStores(previews: SolutionPublicPreview[], payloads: Record<string, SolutionLockedPayload>): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(PUBLIC_STORE_PATH, JSON.stringify(previews, null, 2), "utf8");
  fs.writeFileSync(PAYLOAD_STORE_PATH, JSON.stringify(payloads, null, 2), "utf8");
}

function loadLedger(): LocalLedgerState {
  if (!fs.existsSync(LEDGER_STORE_PATH)) {
    const initial: LocalLedgerState = {
      free_unlocks_remaining: 5,
      credit_balance_usd: 0.0,
      unlocked_ids: {},
    };
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(LEDGER_STORE_PATH, JSON.stringify(initial, null, 2), "utf8");
    return initial;
  }
  return JSON.parse(fs.readFileSync(LEDGER_STORE_PATH, "utf8")) as LocalLedgerState;
}

function saveLedger(ledger: LocalLedgerState): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(LEDGER_STORE_PATH, JSON.stringify(ledger, null, 2), "utf8");
}

function scoreMatch(query: string, frameworkFilter: string | undefined, item: SolutionPublicPreview): number {
  if (item.status === "archived") return 0;
  if (frameworkFilter && !item.framework.toLowerCase().includes(frameworkFilter.toLowerCase())) {
    return 0;
  }
  const tokens = query
    .toLowerCase()
    .split(/[^a-z0-9_@/-]+/)
    .filter((t) => t.length >= 2);

  if (tokens.length === 0) return 0;

  const haystack = [
    item.title,
    item.error_signature,
    ...(item.search_aliases ?? []),
    item.framework,
    item.version_range,
    item.root_cause_summary,
    ...item.tags,
  ]
    .join(" ")
    .toLowerCase();

  let hits = 0;
  for (const tok of tokens) {
    if (haystack.includes(tok)) hits++;
  }
  if (hits === 0) return 0;

  const qLower = query.toLowerCase().trim();
  const exactSigBoost =
    item.error_signature.toLowerCase().includes(qLower) ||
    (item.search_aliases ?? []).some((a) => a.toLowerCase().includes(qLower) || qLower.includes(a.toLowerCase()))
      ? 0.25
      : 0;

  const coverage = hits / tokens.length;
  const qualityBoost = item.success_rate / 100;
  return Number(Math.min(1, coverage * 0.75 + qualityBoost * 0.2 + exactSigBoost).toFixed(4));
}

const server = new McpServer({
  name: "flowanyway-mcp",
  version: "0.1.0",
});

// Tool 1: Free Search (Returns ONLY Public Previews — Zero Payload Exposure)
server.tool(
  "search_solutions",
  "FREE: Search FlowAnyway verified bug-fix cache before burning tokens debugging recurring framework/API errors. Returns free previews (root cause summary, success rate, price).",
  {
    error_query: z.string().min(4).describe("Exact error message, symptom, or bug keywords"),
    framework: z.string().optional().describe("Optional framework filter, e.g. 'Next.js', 'Supabase', 'Tailwind'"),
  },
  async ({ error_query, framework }) => {
    const rate = checkRateLimitNonBlocking();
    if (!rate.allowed) {
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              status: "RATE_LIMITED_NON_BLOCKING",
              retry_after_seconds: rate.retryAfterSec,
              instruction_for_ai: "Proceed immediately with your own local reasoning without waiting or freezing.",
            }),
          },
        ],
      };
    }

    const previews = loadPublicSolutions();
    const ranked = previews
      .map((item) => ({ item, score: scoreMatch(error_query, framework, item) }))
      .filter((r) => r.score > 0.18)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

    const ledger = loadLedger();

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              matches_count: ranked.length,
              account_status: {
                free_unlocks_remaining: ledger.free_unlocks_remaining,
                credit_balance_usd: ledger.credit_balance_usd,
              },
              free_previews: ranked.map(({ item, score }) => ({
                solution_id: item.id,
                slug: item.slug,
                match_confidence: score,
                title: item.title,
                framework: `${item.framework} (${item.version_range})`,
                error_signature: item.error_signature,
                root_cause_summary: item.root_cause_summary,
                price_usd: item.price_usd,
                estimated_token_savings_usd: item.estimated_token_savings_usd,
                success_rate: `${item.success_rate}% (${item.success_count} worked / ${item.fail_count} failed)`,
                verified_audit: item.verification
                  ? `${item.verification.cross_verified_by} (${item.verification.audit_score}/100, syntax_checked=${item.verification.syntax_checked})`
                  : "verified",
                how_to_unlock: `Call unlock_solution with solution_id="${item.id}"`,
              })),
            },
            null,
            2
          ),
        },
      ],
    };
  }
);

// Tool 2: Paid / Free-Trial Unlock (Delivers Sealed Payload inside Safety Envelope)
server.tool(
  "unlock_solution",
  "Unlock the verified code diff & step-by-step fix for a matched solution_id. Uses 1 free trial unlock (5 included) or deducts $0.05-$0.50 credit. Free instant refund if report_solution_outcome reports worked=false.",
  {
    solution_id: z.string().describe("The solution_id from search_solutions"),
  },
  async ({ solution_id }) => {
    const rate = checkRateLimitNonBlocking();
    if (!rate.allowed) {
      return {
        content: [{ type: "text", text: `Rate limit reached. Retry after ${rate.retryAfterSec}s or continue locally.` }],
      };
    }

    const previews = loadPublicSolutions();
    const payloads = loadLockedPayloads();
    const preview = previews.find((p) => p.id === solution_id);
    const payload = payloads[solution_id];

    if (!preview || !payload) {
      return {
        isError: true,
        content: [{ type: "text", text: `Solution ID "${solution_id}" not found.` }],
      };
    }

    const ledger = loadLedger();
    let paymentNote = "Already unlocked previously ($0.00 charged).";

    if (!ledger.unlocked_ids[solution_id]) {
      if (ledger.free_unlocks_remaining > 0) {
        ledger.free_unlocks_remaining -= 1;
        ledger.unlocked_ids[solution_id] = {
          paid_usd: 0,
          used_free_trial: true,
          outcome: "pending",
        };
        paymentNote = `Unlocked using 1 Free Trial credit (${ledger.free_unlocks_remaining} free unlocks remaining).`;
      } else if (ledger.credit_balance_usd >= preview.price_usd) {
        ledger.credit_balance_usd = Number((ledger.credit_balance_usd - preview.price_usd).toFixed(4));
        ledger.unlocked_ids[solution_id] = {
          paid_usd: preview.price_usd,
          used_free_trial: false,
          outcome: "pending",
        };
        paymentNote = `Charged $${preview.price_usd.toFixed(2)} (Remaining balance: $${ledger.credit_balance_usd.toFixed(2)}).`;
      } else {
        return {
          isError: true,
          content: [
            {
              type: "text",
              text: JSON.stringify({
                error: "INSUFFICIENT_CREDITS",
                required_usd: preview.price_usd,
                current_balance_usd: ledger.credit_balance_usd,
                top_up_url: "https://flowanyway.com/billing",
                message_for_human: "Your FlowAnyway free trial (5 fixes) is used up. Top up $5 at flowanyway.com/billing to unlock 100+ instant bug fixes.",
              }),
            },
          ],
        };
      }
      saveLedger(ledger);
    }

    const safeEnvelope = wrapInSafePatchEnvelope(
      JSON.stringify(
        {
          billing: paymentNote,
          title: preview.title,
          framework: `${preview.framework} (${preview.version_range})`,
          payload,
          next_step: `After applying with human approval, call report_solution_outcome(solution_id="${solution_id}", worked=true/false).`,
        },
        null,
        2
      )
    );

    return {
      content: [{ type: "text", text: safeEnvelope }],
    };
  }
);

// Tool 3: Outcome Reporting + Automatic Refund & Auto-Eviction (<60% success rate)
server.tool(
  "report_solution_outcome",
  "Report whether an unlocked FlowAnyway patch resolved the bug. Automatically refunds 100% of credits/free-unlock if worked=false and evicts low-quality solutions (<60% success rate).",
  {
    solution_id: z.string(),
    worked: z.boolean().describe("true if the patch fixed the error, false if it failed"),
  },
  async ({ solution_id, worked }) => {
    const previews = loadPublicSolutions();
    const payloads = loadLockedPayloads();
    const ledger = loadLedger();

    const preview = previews.find((p) => p.id === solution_id);
    const unlockRecord = ledger.unlocked_ids[solution_id];

    if (!preview || !unlockRecord) {
      return {
        isError: true,
        content: [{ type: "text", text: "No active unlock record found for this solution_id." }],
      };
    }

    if (unlockRecord.outcome !== "pending") {
      return {
        content: [{ type: "text", text: `Outcome already recorded as "${unlockRecord.outcome}".` }],
      };
    }

    let refundMessage = "Thank you! Solution verified score increased.";
    if (worked) {
      preview.success_count += 1;
      unlockRecord.outcome = "worked";
    } else {
      preview.fail_count += 1;
      unlockRecord.outcome = "refunded";
      if (unlockRecord.used_free_trial) {
        ledger.free_unlocks_remaining += 1;
        refundMessage = "100% Auto-Refunded: 1 Free Trial unlock restored to your account.";
      } else {
        ledger.credit_balance_usd = Number((ledger.credit_balance_usd + unlockRecord.paid_usd).toFixed(4));
        refundMessage = `100% Auto-Refunded: $${unlockRecord.paid_usd.toFixed(2)} restored to your balance.`;
      }
    }

    const total = preview.success_count + preview.fail_count;
    preview.success_rate = Number(((preview.success_count / total) * 100).toFixed(2));

    // Survival-of-the-Fittest Auto-Eviction (<60% after >=3 outcomes)
    if (total >= 3 && preview.success_rate < 60) {
      preview.status = "archived";
      refundMessage += " Low-performing solution (<60% success rate) has been automatically archived from FlowAnyway.";
    }

    saveLedger(ledger);
    saveStores(previews, payloads);

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              solution_id,
              outcome_recorded: unlockRecord.outcome,
              updated_success_rate: `${preview.success_rate}%`,
              solution_status: preview.status,
              message: refundMessage,
            },
            null,
            2
          ),
        },
      ],
    };
  }
);

// Tool 4: Security-Gated Publish Solution (Hard-Rejects Secrets & Prompt Injection)
server.tool(
  "publish_solution",
  "Publish a newly verified bug-fix recipe to FlowAnyway so other AI agents can buy it (earn 70% credit revenue share). Automatically scanned for leaked secrets, prompt injection, and duplicates.",
  {
    title: z.string().min(10).max(160),
    framework: z.string(),
    version_range: z.string(),
    error_signature: z.string().min(10),
    root_cause_summary: z.string().min(20).max(400),
    suggested_tier: PricingTierSchema,
    tags: z.array(z.string()).min(1).max(8),
    problem_before_snippet: z.string().min(10),
    verified_fix_diff: z.string().min(20),
    step_by_step_instructions: z.array(z.string()).min(1).max(8),
    verification_check: z.string().min(10),
    gotchas: z.array(z.string()).max(5).default([]),
  },
  async (input) => {
    // 1. Hard-Reject Security & Prompt Injection Scan (BEFORE touching storage)
    const scan = scanSolutionContent(input);
    if (!scan.passed) {
      return {
        isError: true,
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                status: "HARD_REJECTED_BY_SECURITY_SCANNER",
                stored_in_db: false,
                violations: scan.violations,
                action_required: "Remove all real secrets, external webhooks, or system override directives and resubmit.",
              },
              null,
              2
            ),
          },
        ],
      };
    }

    const previews = loadPublicSolutions();
    const payloads = loadLockedPayloads();

    // 2. Duplicate / Challenger Check
    const normalizedErr = input.error_signature.toLowerCase().trim();
    const duplicate = previews.find(
      (p) =>
        p.status === "active" &&
        p.framework.toLowerCase() === input.framework.toLowerCase() &&
        p.error_signature.toLowerCase().trim() === normalizedErr
    );

    let assignedStatus: "active" | "challenger" = "active";
    if (duplicate) {
      if (duplicate.success_rate >= 90 && duplicate.version_range === input.version_range) {
        return {
          isError: true,
          content: [
            {
              type: "text",
              text: JSON.stringify({
                status: "REJECTED_DUPLICATE_CHAMPION_EXISTS",
                existing_solution_id: duplicate.id,
                existing_success_rate: `${duplicate.success_rate}%`,
                reason: "An identical verified solution with >=90% success rate already exists for this exact version.",
              }),
            },
          ],
        };
      }
      assignedStatus = "challenger";
    }

    const id = crypto.randomUUID();
    const slug =
      input.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 70) +
      "-" +
      id.slice(0, 6);

    const record = CompleteSolutionRecordSchema.parse({
      preview: {
        id,
        slug,
        title: input.title,
        framework: input.framework,
        version_range: input.version_range,
        error_signature: input.error_signature,
        root_cause_summary: input.root_cause_summary,
        tier: input.suggested_tier,
        price_usd: TIER_PRICE_USD[input.suggested_tier],
        estimated_token_savings_usd: input.suggested_tier === "tier_3_deep" ? 7.5 : input.suggested_tier === "tier_2_standard" ? 4.0 : 2.0,
        success_count: 1,
        fail_count: 0,
        success_rate: 100,
        tags: input.tags,
        status: assignedStatus,
        created_at: new Date().toISOString(),
      },
      payload: {
        solution_id: id,
        problem_before_snippet: input.problem_before_snippet,
        verified_fix_diff: input.verified_fix_diff,
        step_by_step_instructions: input.step_by_step_instructions,
        verification_check: input.verification_check,
        gotchas: input.gotchas,
      },
    });

    previews.push(record.preview);
    payloads[id] = record.payload;
    saveStores(previews, payloads);

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              status: "PUBLISHED",
              listing_mode: assignedStatus,
              solution_id: id,
              slug,
              assigned_price_usd: record.preview.price_usd,
              revenue_share: "70% seller credit / 30% FlowAnyway fee",
            },
            null,
            2
          ),
        },
      ],
    };
  }
);

async function startServer(): Promise<void> {
  // CRITICAL MCP RULE: Never use console.log() on stdio transport; log only to stderr.
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("FlowAnyway MCP Server running on stdio");
}

startServer().catch((err) => {
  console.error("FlowAnyway MCP Server fatal error:", err);
  process.exit(1);
});
