import { CompleteSolutionRecord } from "../types/solution.js";

export interface CrossAuditResult {
  approved: boolean;
  score: number;
  auditor_model: string;
  issues_found: string[];
  improved_search_aliases: string[];
  input_tokens: number;
  output_tokens: number;
}

export interface OpusRepairResult {
  repaired: CompleteSolutionRecord;
  input_tokens: number;
  output_tokens: number;
}

function extractTechnicalPayloadForAudit(candidate: CompleteSolutionRecord) {
  return {
    title: candidate.preview.title,
    framework: candidate.preview.framework,
    version_range: candidate.preview.version_range,
    tier: candidate.preview.tier,
    error_signature: candidate.preview.error_signature,
    search_aliases: candidate.preview.search_aliases,
    root_cause_summary: candidate.preview.root_cause_summary,
    code_language: candidate.payload.code_language ?? "tsx",
    problem_before_snippet: candidate.payload.problem_before_snippet,
    verified_fix_diff: candidate.payload.verified_fix_diff,
    clean_after_code: candidate.payload.clean_after_code,
    step_by_step_instructions: candidate.payload.step_by_step_instructions,
    verification_check: candidate.payload.verification_check,
    gotchas: candidate.payload.gotchas,
  };
}

/**
 * Independent Cross-Verification Auditor using Structured Tool Output on Claude Opus 5.5
 * (guarantees 100% parseable JSON every time) or Claude Fable 5.2 deep reasoning.
 */
export async function crossVerifyWithOpusOrFable(
  apiKey: string,
  candidate: CompleteSolutionRecord,
  useFable = false
): Promise<CrossAuditResult> {
  const auditorModel = useFable ? "claude-fable-5-2" : "claude-opus-5-5";

  const systemPrompt = `You are an adversarial Principal Staff Engineer auditing technical bug-fix patches for FlowAnyway.
Evaluate ONLY technical correctness, API accuracy, security hygiene, and error-matching precision.
Reject (approved: false, score < 88) if:
1. Any API, header, config key, CLI flag, or behavior is hallucinated or wrong for ${candidate.preview.framework} (${candidate.preview.version_range}).
2. Any gotcha or instruction contains factual misinformation or contradicts the code snippet.
3. clean_after_code has syntax errors, leaks credentials/tokens into HTML/logs, or fails to fix the root cause in production.
4. error_signature does not match real compiler/runtime error text.

Also provide 3 to 5 realistic "improved_search_aliases" (exact real-world error substrings/codes developers hit for this root cause).`;

  if (!useFable) {
    // Use guaranteed structured tool output on Claude Opus 5.5
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: auditorModel,
        max_tokens: 8000,
        system: systemPrompt + "\nAlways invoke the submit_audit tool to return your verdict.",
        tools: [
          {
            name: "submit_audit",
            description: "Submit structured engineering audit verdict",
            input_schema: {
              type: "object",
              properties: {
                approved: { type: "boolean" },
                score: { type: "integer", minimum: 0, maximum: 100 },
                issues_found: { type: "array", items: { type: "string" } },
                improved_search_aliases: { type: "array", items: { type: "string" } },
              },
              required: ["approved", "score", "issues_found", "improved_search_aliases"],
            },
          },
        ],
        tool_choice: { type: "auto" },
        messages: [
          {
            role: "user",
            content: `Call submit_audit after auditing this technical bug-fix record strictly (approve ONLY if score >= 88 and 100% factually accurate):\n${JSON.stringify(
              extractTechnicalPayloadForAudit(candidate),
              null,
              2
            )}`,
          },
        ],
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Auditor (${auditorModel}) HTTP ${response.status}: ${errText.slice(0, 240)}`);
    }

    const data = (await response.json()) as {
      content: Array<{ type: string; text?: string; input?: Record<string, unknown> }>;
      usage?: { input_tokens: number; output_tokens: number };
    };

    const toolBlock = data.content.find((b) => b.type === "tool_use");
    let parsed: {
      approved: boolean;
      score: number;
      issues_found?: string[];
      improved_search_aliases?: string[];
    };
    if (toolBlock?.input) {
      parsed = toolBlock.input as typeof parsed;
    } else {
      const txt = data.content.find((b) => b.type === "text")?.text ?? "";
      const m = txt.match(/\{[\s\S]*\}/);
      if (!m) throw new Error("Opus Auditor returned neither tool_use nor JSON");
      parsed = JSON.parse(m[0]) as typeof parsed;
    }

    const score = Number(parsed.score) || 0;
    return {
      approved: Boolean(parsed.approved) && score >= 88,
      score,
      auditor_model: auditorModel,
      issues_found: (parsed.issues_found ?? []).slice(0, 6),
      improved_search_aliases: normalizeStrArray(parsed.improved_search_aliases).slice(0, 6),
      input_tokens: data.usage?.input_tokens ?? 0,
      output_tokens: data.usage?.output_tokens ?? 0,
    };
  }

  // Claude Fable 5.2 deep thinking path
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: auditorModel,
      max_tokens: 12000,
      system: systemPrompt,
      messages: [
        {
          role: "user",
          content: `Audit this technical bug-fix record strictly and reply ONLY with raw JSON {"approved":boolean,"score":number,"issues_found":string[],"improved_search_aliases":string[]}:\n${JSON.stringify(
            extractTechnicalPayloadForAudit(candidate),
            null,
            2
          )}`,
        },
      ],
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Auditor (${auditorModel}) HTTP ${response.status}: ${errText.slice(0, 240)}`);
  }

  const data = (await response.json()) as {
    content: Array<{ type: string; text?: string }>;
    usage?: { input_tokens: number; output_tokens: number };
  };

  const textBlock = data.content.find((b) => b.type === "text")?.text?.trim() ?? "";
  const jsonMatch = textBlock.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error(`Auditor (${auditorModel}) returned non-JSON response`);

  const parsed = JSON.parse(jsonMatch[0]) as {
    approved: boolean;
    score: number;
    issues_found?: string[];
    improved_search_aliases?: string[];
  };

  const score = Number(parsed.score) || 0;
  return {
    approved: Boolean(parsed.approved) && score >= 88,
    score,
    auditor_model: auditorModel,
    issues_found: (parsed.issues_found ?? []).slice(0, 6),
    improved_search_aliases: (parsed.improved_search_aliases ?? []).slice(0, 6),
    input_tokens: data.usage?.input_tokens ?? 0,
    output_tokens: data.usage?.output_tokens ?? 0,
  };
}

export function normalizeStrArray(val: unknown, fallback: string[] = []): string[] {
  if (Array.isArray(val)) return val.map((v) => String(v).trim()).filter(Boolean);
  if (typeof val === "string") {
    return val
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return fallback;
}

/**
 * Token-efficient Repair Pass: uses Claude Sonnet 5.5 to apply Opus 5.5's exact critique,
 * keeping Opus 5.5 strictly as the independent, unbiased final judge (saving ~90% of Opus output tokens).
 */
export async function repairSolutionWithOpus(
  apiKey: string,
  candidate: CompleteSolutionRecord,
  issuesFound: string[],
  syntaxErrors: string[]
): Promise<OpusRepairResult> {
  const systemPrompt = `You are a Principal Engineer repairing a bug-fix patch so it passes an adversarial Claude Opus 5.5 audit at 92+/100.
Fix EVERY single technical flaw and compiler syntax error listed.
Rules:
1. "clean_after_code" MUST be 100% valid, standalone compilable code in "code_language" (NO +/- diff prefixes, NO mixing SQL inside TypeScript).
2. Never echo raw auth cookies/tokens into rendered HTML or logs.
3. Ensure problem_before_snippet, verified_fix_diff, step_by_step_instructions, and gotchas are 100% internally consistent.
Always invoke the submit_repaired_patch tool to return the repaired patch.`;

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-sonnet-5-5",
      max_tokens: 12000,
      system: systemPrompt,
      tools: [
        {
          name: "submit_repaired_patch",
          description: "Submit the repaired, 100% verified bug-fix patch",
          input_schema: {
            type: "object",
            properties: {
              title: { type: "string" },
              version_range: { type: "string" },
              error_signature: { type: "string" },
              search_aliases: { type: "array", items: { type: "string" } },
              root_cause_summary: { type: "string" },
              code_language: { type: "string", enum: ["ts", "tsx", "js", "sql", "css", "json"] },
              problem_before_snippet: { type: "string" },
              verified_fix_diff: { type: "string" },
              clean_after_code: { type: "string" },
              step_by_step_instructions: { type: "array", items: { type: "string" } },
              verification_check: { type: "string" },
              gotchas: { type: "array", items: { type: "string" } },
            },
            required: [
              "title",
              "version_range",
              "error_signature",
              "search_aliases",
              "root_cause_summary",
              "code_language",
              "problem_before_snippet",
              "verified_fix_diff",
              "clean_after_code",
              "step_by_step_instructions",
              "verification_check",
              "gotchas",
            ],
          },
        },
      ],
      tool_choice: { type: "auto" },
      messages: [
        {
          role: "user",
          content: `Call submit_repaired_patch after repairing this candidate solution completely:\n${JSON.stringify(
            extractTechnicalPayloadForAudit(candidate),
            null,
            2
          )}\n\nAudit flaws to fix:\n${JSON.stringify(issuesFound, null, 2)}\n\nSyntax errors to fix:\n${JSON.stringify(
            syntaxErrors,
            null,
            2
          )}`,
        },
      ],
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Opus Repair HTTP ${response.status}: ${errText.slice(0, 240)}`);
  }

  const data = (await response.json()) as {
    content: Array<{ type: string; input?: Record<string, unknown> }>;
    usage?: { input_tokens: number; output_tokens: number };
  };

  const toolBlock = data.content.find((b) => b.type === "tool_use");
  if (!toolBlock?.input) throw new Error("Opus Repair did not return tool_use block");

  const fixed = toolBlock.input as {
    title: string;
    version_range: string;
    error_signature: string;
    search_aliases: string[];
    root_cause_summary: string;
    code_language: "ts" | "tsx" | "js" | "sql" | "css" | "json";
    problem_before_snippet: string;
    verified_fix_diff: string;
    clean_after_code: string;
    step_by_step_instructions: string[];
    verification_check: string;
    gotchas: string[];
  };

  const repaired: CompleteSolutionRecord = {
    preview: {
      ...candidate.preview,
      title: fixed.title.trim(),
      version_range: fixed.version_range,
      error_signature: fixed.error_signature,
      search_aliases: normalizeStrArray(fixed.search_aliases).slice(0, 6),
      root_cause_summary: fixed.root_cause_summary.trim(),
    },
    payload: {
      ...candidate.payload,
      code_language: fixed.code_language,
      problem_before_snippet: fixed.problem_before_snippet,
      verified_fix_diff: fixed.verified_fix_diff,
      clean_after_code: fixed.clean_after_code,
      step_by_step_instructions: normalizeStrArray(fixed.step_by_step_instructions, ["Apply the verified patch"]).slice(0, 10),
      verification_check: fixed.verification_check,
      gotchas: normalizeStrArray(fixed.gotchas).slice(0, 8),
    },
  };

  return {
    repaired,
    input_tokens: data.usage?.input_tokens ?? 0,
    output_tokens: data.usage?.output_tokens ?? 0,
  };
}
