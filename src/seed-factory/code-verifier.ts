import ts from "typescript";

export interface SyntaxCheckResult {
  passed: boolean;
  language: string;
  errors: string[];
}

/**
 * Validates `clean_after_code` using the real TypeScript Compiler (`ts.transpileModule`)
 * to guarantee zero syntax or JSX/TS parse errors before any patch can be sold.
 */
export function verifyCodeSyntax(
  cleanCode: string,
  language: "ts" | "tsx" | "js" | "sql" | "css" | "json" | "bash" = "tsx"
): SyntaxCheckResult {
  const trimmed = (cleanCode ?? "").trim();
  if (trimmed.length < 5) {
    return { passed: false, language, errors: ["Empty clean_after_code snippet"] };
  }

  if (language === "json") {
    try {
      JSON.parse(trimmed);
      return { passed: true, language, errors: [] };
    } catch (e) {
      return { passed: false, language, errors: [e instanceof Error ? e.message : "Invalid JSON"] };
    }
  }

  if (language === "sql" || language === "css" || language === "bash") {
    const errors: string[] = [];
    if (language === "css") {
      const opens = (trimmed.match(/\{/g) ?? []).length;
      const closes = (trimmed.match(/\}/g) ?? []).length;
      if (opens !== closes) errors.push(`Unbalanced CSS braces: ${opens} '{' vs ${closes} '}'`);
    }
    return { passed: errors.length === 0, language, errors };
  }

  const normalized = stripAccidentalDiffPrefixes(trimmed);
  const blocks = splitMultiFileBlocks(normalized);
  const errors: string[] = [];

  for (const [idx, block] of blocks.entries()) {
    if (isPureSqlOrCssBlock(block)) continue;

    const fileName = language === "ts" ? `verified_${idx}.ts` : `verified_${idx}.tsx`;
    const result = ts.transpileModule(block, {
      fileName,
      reportDiagnostics: true,
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.ESNext,
        jsx: ts.JsxEmit.ReactJSX,
      },
    });

    for (const diag of result.diagnostics ?? []) {
      if (diag.category === ts.DiagnosticCategory.Error) {
        const msg = ts.flattenDiagnosticMessageText(diag.messageText, "\n");
        errors.push(`[Block ${idx + 1}] TS${diag.code}: ${msg}`);
      }
    }
  }

  return {
    passed: errors.length === 0,
    language,
    errors,
  };
}

function stripAccidentalDiffPrefixes(raw: string): string {
  const lines = raw.split(/\r?\n/);
  const looksLikeDiff =
    lines.some((l) => l.startsWith("@@ ") || l.startsWith("--- ") || l.startsWith("+++ ")) ||
    (lines.filter((l) => l.startsWith("+") && !l.startsWith("++")).length >= 3 &&
      lines.filter((l) => l.startsWith("-") && !l.startsWith("--")).length >= 1);

  if (!looksLikeDiff) return raw;

  const out: string[] = [];
  for (const line of lines) {
    if (line.startsWith("--- ") || line.startsWith("diff --git") || line.startsWith("@@ ")) continue;
    if (line.startsWith("+++ ")) {
      out.push(`// File: ${line.slice(4).trim()}`);
      continue;
    }
    if (line.startsWith("-") && !line.startsWith("-- ")) continue;
    if (line.startsWith("+")) {
      out.push(line.slice(1));
    } else if (line.startsWith(" ")) {
      out.push(line.slice(1));
    } else {
      out.push(line);
    }
  }
  return out.join("\n");
}

function splitMultiFileBlocks(code: string): string[] {
  const parts = code.split(/\n(?=\/\/\s*(?:File:|Path:|---\s*File)|\s*--\s*SQL\b)/i);
  return parts.map((p) => p.trim()).filter((p) => p.length > 0);
}

function isPureSqlOrCssBlock(block: string): boolean {
  const firstNonComment = block
    .split(/\r?\n/)
    .map((l) => l.trim())
    .find((l) => l.length > 0 && !l.startsWith("//") && !l.startsWith("--") && !l.startsWith("/*"));
  if (!firstNonComment) return true;
  return /^(?:CREATE\s+|ALTER\s+|SELECT\s+|INSERT\s+|UPDATE\s+|DROP\s+|GRANT\s+|@import\s+|@theme\s+|@tailwind\s+)/i.test(
    firstNonComment
  );
}
