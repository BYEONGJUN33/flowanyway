import type { SolutionPreview } from "./types";

/**
 * Patterns that indicate a sentence or title is leaking an actionable fix recipe
 * (method calls, config directives, code snippets, or prescriptive verbs).
 */
const PRESCRIPTIVE_FIX_PATTERNS: RegExp[] = [
  /`[^`]+`/,
  /\b[a-zA-Z_][a-zA-Z0-9_]*\([^)]*\)/,
  /@[a-z][a-z0-9-]*/i,
  /\b(export\s+const|import\s+|use\s+client|use\s+server|search_path|force-dynamic|runtime\s*=|globalThis|postinstall|extendTailwindMerge|token_hash|verifyOtp|ON\s+CONFLICT|req\.text|React\.use)\b/i,
  /\b(by\s+(calling|setting|adding|passing|wrapping|replacing|using|referencing|forwarding|switching|caching|exporting|moving|running|pinning|configuring|enabling|disabling|creating|updating|importing|checking|validating|normalizing|handling))\b/i,
  /\b(instead\s+of|configured\s+.{0,30}\s+through|moved\s+.{0,30}\s+into|reference\s+it|unwrap|must\s+be|needs?\s+(to|two)|should\s+be|switch\s+to|replace\s+with|workaround|solution\s+is|fix\s+by|pinning|getUser|getSession)\b/i,
];

const TITLE_RESIDUAL_HINT_PATTERNS: RegExp[] = [
  /@[a-z][a-z0-9-]*/i,
  /\b(unwrap|React\.use|getUser|getSession|globalThis|postinstall|extendTailwindMerge|token_hash|verifyOtp|ON\s+CONFLICT|req\.text|runtime\s*=|force-dynamic|search_path|OPTIONS\s+handler|Access-Control|after\(\)|Server\s+Action|WebSocket|Pool\b|metadataBase\s+in\s+the\s+root|use\s+client|use\s+server|pinning|instead\s+of)\b/i,
  /^(Replace|Use|Pin|Set|Add|Wrap|Switch|Enable|Disable|Call|Pass|Configure|Move|Export|Import|Cache|Run)\s+/i,
  /\b(by\s+[a-z]+ing|using\s+|via\s+|with\s+(a\s+)?(safe|transactional|custom|explicit|proper|normalized))\b/i,
];

function sanitizeText(input: string): string {
  return input.replace(/[\u2014\u2013]/g, "-").replace(/\s+/g, " ").trim();
}

export function compactVersionLabel(version: string): string {
  const clean = sanitizeText(version)
    .split(/[;(,]/)[0]
    ?.trim();
  if (
    !clean ||
    clean.length > 28 ||
    PRESCRIPTIVE_FIX_PATTERNS.some((p) => p.test(clean))
  ) {
    return "affected versions";
  }
  return clean;
}

/**
 * Strips actionable fix hints ("by using @reference", "with extendTailwindMerge",
 * "(use @theme inline...)", "Replace getSession() with getUser()") from public titles
 * so only the error symptom and framework context are shown before unlock.
 */
export function buildPublicSymptomTitle(input: {
  title: string;
  frameworkLabel: string;
  version: string;
  errorMessage: string;
  tags: string[];
}): string {
  let candidate = sanitizeText(input.title)
    .replace(
      /\s*\((?:use|using|set|add|pass|call|replace|wrap|pin|via|by|there is no)\b[^)]*\)/gi,
      "",
    )
    .replace(
      /\s+by\s+(?:using|caching|exporting|adding|moving|running|setting|wrapping|passing|pinning|calling|switching|replacing|configuring|enabling|disabling|creating|updating|importing|checking|validating|normalizing|forwarding|handling)\b.*$/i,
      "",
    )
    .replace(/\s+using\s+.*$/i, "")
    .replace(
      /\s+with\s+(?:a\s+safe|a\s+transactional|extendTailwindMerge|getUser|React\.use|@|token_hash|Pool\b|OPTIONS\b|raw\s+body).*$/i,
      "",
    )
    .replace(
      /:\s*(?:unwrap|use|call|set|add|replace|pin|wrap|switch|pass|enable|disable|move|import|export|configure|how\s+to|make\s+.*follow)\b.*$/i,
      "",
    )
    .replace(/[\s:,-]+$/, "")
    .trim();

  const isCleanSymptom =
    candidate.length >= 16 &&
    !TITLE_RESIDUAL_HINT_PATTERNS.some((p) => p.test(candidate));

  if (isCleanSymptom) {
    return candidate;
  }

  // Fallback: crisp symptom-only title derived from framework + sanitized error snippet or tags
  const rawErr = sanitizeText(input.errorMessage)
    .replace(/^No compiler or runtime error\.\s*Silent symptom:\s*/i, "")
    .replace(/^Symptom only\s*\([^)]*\):\s*/i, "")
    .trim();

  const errFirstClause = rawErr.split(/[.!?\n]/)[0]?.trim() ?? "";
  const safeErr =
    errFirstClause.length >= 12 &&
    errFirstClause.length <= 92 &&
    !TITLE_RESIDUAL_HINT_PATTERNS.some((p) => p.test(errFirstClause))
      ? errFirstClause
      : null;

  if (safeErr) {
    return `${input.frameworkLabel}: ${safeErr}`;
  }

  const versionTag = compactVersionLabel(input.version);
  const tagHint = input.tags.slice(0, 2).join(" / ");
  return tagHint
    ? `${input.frameworkLabel} (${versionTag}): ${tagHint} error`
    : `${input.frameworkLabel} (${versionTag}) runtime/build issue`;
}

/**
 * Produces a diagnostic-only public preview without leaking actionable fix steps,
 * API method names, or config directives to unauthenticated searches / web crawlers.
 */
export function buildPublicDiagnosticTeaser(fix: {
  frameworkLabel: string;
  version: string;
  tags: string[];
  rootCause: string;
  diffStats: SolutionPreview["diffStats"];
}): string {
  const clean = sanitizeText(fix.rootCause);
  const firstSentence = clean
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean)[0];

  const safeOpening =
    firstSentence &&
    firstSentence.length >= 24 &&
    firstSentence.length <= 210 &&
    !PRESCRIPTIVE_FIX_PATTERNS.some((pattern) => pattern.test(firstSentence))
      ? firstSentence
      : null;

  const fileWord = fix.diffStats.files === 1 ? "file" : "files";
  const scopeNote = `Verified patch spans ${fix.diffStats.files} ${fileWord} (+${fix.diffStats.additions}/-${fix.diffStats.deletions} lines) and is delivered via MCP unlock.`;

  if (safeOpening) {
    return `${safeOpening} ${scopeNote}`;
  }

  const versionTag = compactVersionLabel(fix.version);
  const tagSummary =
    fix.tags.length > 0 ? ` (${fix.tags.slice(0, 3).join(", ")})` : "";
  return `Version-specific runtime/build failure in ${fix.frameworkLabel} (${versionTag})${tagSummary}. ${scopeNote}`;
}

/**
 * Scrubs API keys, JWTs, database connection URIs, auth headers, private keys,
 * email addresses, and local OS usernames before logging user search queries or error logs.
 */
export function redactSensitiveText(input: string, maxLength = 500): string {
  let out = input
    .replace(
      /-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z0-9 ]*PRIVATE KEY-----/g,
      "[REDACTED_PRIVATE_KEY]",
    )
    .replace(
      /\b(postgres(?:ql)?|mysql|mongodb(?:\+srv)?|rediss?):\/\/[^\s'"]+/gi,
      "$1://[REDACTED_URI]",
    )
    .replace(
      /\b(Bearer|Basic)\s+[A-Za-z0-9._~+/=-]{8,}/gi,
      "$1 [REDACTED_TOKEN]",
    )
    .replace(
      /\b(sk-[A-Za-z0-9_-]{10,}|faw_(?:live|test)_[A-Za-z0-9_-]+|polar_(?:oat|whs)_[A-Za-z0-9_-]+|whsec_[A-Za-z0-9+/=_-]+|gh[pousr]_[A-Za-z0-9]{16,}|AKIA[0-9A-Z]{16}|sbp_[A-Za-z0-9]{16,})\b/g,
      "[REDACTED_SECRET]",
    )
    .replace(
      /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/g,
      "[REDACTED_JWT]",
    )
    .replace(
      /\b(api[_-]?key|secret|password|passwd|access[_-]?token|service[_-]?role)\s*[:=]\s*['"]?[A-Za-z0-9._~+/=-]{6,}['"]?/gi,
      "$1=[REDACTED]",
    )
    .replace(
      /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g,
      "[REDACTED_EMAIL]",
    )
    .replace(/[A-Za-z]:\\Users\\[^\\\s'"]+/g, "C:\\Users\\[REDACTED]")
    .replace(/\/(?:Users|home)\/[^/\s'"]+/g, "/[REDACTED_HOME]")
    .replace(/[\u2014\u2013]/g, "-")
    .replace(/\s+/g, " ")
    .trim();

  if (out.length > maxLength) {
    out = out.slice(0, maxLength);
  }
  return out;
}
