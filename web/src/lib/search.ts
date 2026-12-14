import type { FrameworkFilterId, SolutionPreview } from "./types";

const STOP_WORDS = new Set([
  "a", "an", "and", "are", "at", "be", "been", "by", "error", "for", "from",
  "has", "in", "is", "it", "its", "not", "of", "on", "or", "that", "the",
  "this", "to", "was", "with", "you", "your",
]);

const PASTE_THRESHOLD = 0.55;

function tokenize(text: string): string[] {
  const words = text.toLowerCase().match(/[a-z0-9_@/-]+/g) ?? [];
  return [
    ...new Set(words.filter((w) => w.length > 1 && !STOP_WORDS.has(w))),
  ];
}

export function searchFixes(
  fixes: SolutionPreview[],
  query: string,
  filter: FrameworkFilterId = "all",
): SolutionPreview[] {
  const pool =
    filter === "all" ? fixes : fixes.filter((fix) => fix.framework === filter);
  const raw = query.trim().toLowerCase();
  if (!raw) return pool;

  const queryTokens = tokenize(raw);
  const scored: Array<{ fix: SolutionPreview; score: number }> = [];

  for (const fix of pool) {
    const aliases = fix.searchAliases ?? [];
    const haystack = [
      fix.title,
      fix.errorMessage,
      ...aliases,
      fix.frameworkLabel,
      fix.version,
      fix.rootCause,
      ...fix.tags,
    ]
      .join(" ")
      .toLowerCase();

    let score = 0;
    if (queryTokens.length === 0) {
      if (haystack.includes(raw)) score = 1;
    } else {
      const matchedTokens = queryTokens.filter((token) => haystack.includes(token)).length;
      const typedCoverage = matchedTokens / queryTokens.length;

      const errorTokens = tokenize([fix.errorMessage, ...aliases].join(" "));
      const pasted =
        errorTokens.length === 0
          ? 0
          : errorTokens.filter((token) => raw.includes(token)).length /
            errorTokens.length;

      const exactAliasBoost =
        fix.errorMessage.toLowerCase().includes(raw) ||
        aliases.some((a) => a.toLowerCase().includes(raw) || raw.includes(a.toLowerCase()))
          ? 0.45
          : 0;

      if (typedCoverage === 1) {
        score = 1.2 + pasted + exactAliasBoost;
      } else if (typedCoverage >= 0.6) {
        score = typedCoverage * 0.9 + pasted + exactAliasBoost;
      } else if (pasted >= PASTE_THRESHOLD || exactAliasBoost > 0) {
        score = Math.max(pasted, exactAliasBoost);
      }
    }

    if (score > 0) scored.push({ fix, score });
  }

  return scored.sort((a, b) => b.score - a.score).map((item) => item.fix);
}
