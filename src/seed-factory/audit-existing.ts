import fs from "node:fs";
import path from "node:path";
import { CompleteSolutionRecordSchema, SolutionLockedPayload, SolutionPublicPreview } from "../types/solution.js";
import { scanSolutionContent } from "../security/scanner.js";
import { verifyCodeSyntax } from "./code-verifier.js";
import { crossVerifyWithOpusOrFable, repairSolutionWithOpus } from "./cross-verifier.js";

const PROJECT_ROOT = path.resolve(import.meta.dirname, "../..");
const DATA_DIR = path.join(PROJECT_ROOT, "data");
const PUBLIC_STORE_PATH = path.join(DATA_DIR, "solutions_public.json");
const PAYLOAD_STORE_PATH = path.join(DATA_DIR, "solutions_payload.json");

function loadApiKey(): string {
  const envText = fs.readFileSync(path.join(PROJECT_ROOT, ".env.local"), "utf8");
  const line = envText.split(/\r?\n/).find((l) => l.trim().startsWith("ANTHROPIC_API_KEY="));
  if (!line) throw new Error("ANTHROPIC_API_KEY missing in .env.local");
  return line.split("=", 2)[1]!.trim();
}

async function main() {
  const apiKey = loadApiKey();
  const previews = JSON.parse(fs.readFileSync(PUBLIC_STORE_PATH, "utf8")) as SolutionPublicPreview[];
  const payloads = JSON.parse(fs.readFileSync(PAYLOAD_STORE_PATH, "utf8")) as Record<string, SolutionLockedPayload>;

  console.log(`🧐 Auditing & Self-Healing ${previews.length} existing solutions with TS Compiler + Claude Opus 5.5 / Fable 5.2...\n`);

  const verifiedPreviews: SolutionPublicPreview[] = [];
  const verifiedPayloads: Record<string, SolutionLockedPayload> = {};

  const BATCH_SIZE = 5;
  for (let i = 0; i < previews.length; i += BATCH_SIZE) {
    const slice = previews.slice(i, i + BATCH_SIZE);
    await Promise.all(
      slice.map(async (preview) => {
        try {
          const payload = payloads[preview.id];
          if (!payload) return;

          let current = { preview, payload };
          let syntax = verifyCodeSyntax(
            current.payload.clean_after_code ?? current.payload.verified_fix_diff,
            current.payload.code_language ?? "tsx"
          );
          let audit = await crossVerifyWithOpusOrFable(apiKey, current, false);

          if (!syntax.passed || !audit.approved) {
            console.log(
              `🔧 [REPAIRING ${preview.slug}] Initial score=${audit.score}/100, syntax=${syntax.passed} -> Running Opus 5.5 Repair...`
            );
            const repairRes = await repairSolutionWithOpus(apiKey, current, audit.issues_found, syntax.errors);
            current = CompleteSolutionRecordSchema.parse(repairRes.repaired);

            syntax = verifyCodeSyntax(
              current.payload.clean_after_code ?? current.payload.verified_fix_diff,
              current.payload.code_language ?? "tsx"
            );
            const sec = scanSolutionContent(current);
            if (!sec.passed) {
              console.warn(`🛡️ [SECURITY DROP] ${preview.slug} failed security after repair`);
              return;
            }

            const useFableForFinal = current.preview.tier === "tier_3_deep";
            audit = await crossVerifyWithOpusOrFable(apiKey, current, useFableForFinal);
          }

          if (syntax.passed && audit.approved) {
            if (audit.improved_search_aliases.length > 0) {
              current.preview.search_aliases = Array.from(
                new Set([...(current.preview.search_aliases ?? []), ...audit.improved_search_aliases])
              ).slice(0, 7);
            }
            current.preview.verification = {
              syntax_checked: true,
              cross_verified_by: audit.auditor_model,
              audit_score: audit.score,
              audited_at: new Date().toISOString(),
              source_type: "curated_breaking_change",
            };
            verifiedPreviews.push(current.preview);
            verifiedPayloads[current.preview.id] = current.payload;
            console.log(`✅ [CERTIFIED ${audit.score}/100 by ${audit.auditor_model}] ${current.preview.slug}`);
          } else {
            console.warn(
              `❌ [DROPPED score=${audit.score}, syntax=${syntax.passed}] ${preview.slug} did not meet >=90 bar (${audit.issues_found[0] ?? ""}).`
            );
          }
        } catch (err) {
          console.warn(`⚠️ [ERROR on ${preview.slug}]:`, err instanceof Error ? err.message : err);
        }
      })
    );
  }

  fs.writeFileSync(PUBLIC_STORE_PATH, JSON.stringify(verifiedPreviews, null, 2), "utf8");
  fs.writeFileSync(PAYLOAD_STORE_PATH, JSON.stringify(verifiedPayloads, null, 2), "utf8");
  console.log(`\n🏆 Audit & Repair Complete: ${verifiedPreviews.length}/${previews.length} certified at >=90/100 + TS compiled!`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
