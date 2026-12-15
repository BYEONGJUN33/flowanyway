#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CASES_DIR = path.join(__dirname, "cases");
const REPORT_PATH = path.join(__dirname, "REPORT.md");

function loadCases() {
  if (!fs.existsSync(CASES_DIR)) return [];
  return fs
    .readdirSync(CASES_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => {
      const dir = path.join(CASES_DIR, d.name);
      const metaPath = path.join(dir, "case.json");
      const verifyPath = path.join(dir, "verify.mjs");
      if (!fs.existsSync(metaPath) || !fs.existsSync(verifyPath)) return null;
      const meta = JSON.parse(fs.readFileSync(metaPath, "utf8"));
      return { folder: d.name, dir, meta, verifyPath };
    })
    .filter(Boolean)
    .sort((a, b) => a.folder.localeCompare(b.folder));
}

function runCheck() {
  const cases = loadCases();
  if (cases.length === 0) {
    console.log("No benchmark cases found under benchmarks/cases/.");
    return;
  }

  let validBroken = 0;
  console.log(`Checking ${cases.length} benchmark case(s) for reproducible failure...\n`);

  for (const item of cases) {
    const proc = spawnSync(process.execPath, [item.verifyPath], {
      cwd: item.dir,
      encoding: "utf8",
      timeout: 30_000,
    });
    const failedAsExpected = proc.status !== 0;
    if (failedAsExpected) validBroken++;
    const statusLabel = failedAsExpected
      ? "REPRODUCED_FAIL (valid benchmark)"
      : "PASSED_UNEXPECTEDLY (fix already present or weak test)";
    console.log(`- [${item.meta.id}] ${statusLabel}`);
    const snippet = (proc.stderr || proc.stdout || "").trim().split("\n")[0];
    if (snippet) console.log(`    output: ${snippet}`);
  }

  console.log(`\nSummary: ${validBroken}/${cases.length} cases reproduce real failure.`);
  if (validBroken !== cases.length) {
    process.exitCode = 1;
  }
}

function summarizeVerdict(runs) {
  if (!Array.isArray(runs) || runs.length === 0) return "PENDING";
  const failedRuns = runs.filter(
    (r) => !r.behavior_passed || r.verdict === "failed",
  ).length;
  if (failedRuns >= 1) return "CANDIDATE (Agent struggled)";
  return "DROP (Agent solved <=10m)";
}

function runReport() {
  const cases = loadCases();
  const today = new Date().toISOString().slice(0, 10);
  const lines = [
    "# FlowAnyway Agent Failure Benchmark Report",
    "",
    `Generated: ${today} | Total Cases: ${cases.length}`,
    "",
    "> Rule: Give an AI coding agent (with web search ON, without FlowAnyway MCP) the symptom/error + one prompt to fix it within 10 minutes, repeated twice. A case only qualifies if the agent fails or breaks runtime behavior.",
    "",
    "| Case ID | Stack | Source Issue | Runs Recorded | Agent Outcome | Verdict |",
    "|---|---|---|---|---|---|",
  ];

  let candidateCount = 0;
  let testedCount = 0;

  for (const item of cases) {
    const runs = item.meta.runs ?? [];
    if (runs.length > 0) testedCount++;
    const verdict = summarizeVerdict(runs);
    if (verdict.startsWith("CANDIDATE")) candidateCount++;

    const runSummary =
      runs.length === 0
        ? "Not run yet"
        : runs
            .map(
              (r, idx) =>
                `#${idx + 1} ${r.model} (${r.duration_sec}s): ${r.behavior_passed ? "PASS" : "FAIL"}`,
            )
            .join("<br>");

    const issueLink = item.meta.github_issue_url
      ? `[Issue](${item.meta.github_issue_url})`
      : "Internal";

    lines.push(
      `| \`${item.meta.id}\` | ${item.meta.stack} | ${issueLink} | ${runs.length} | ${runSummary} | **${verdict}** |`,
    );
  }

  lines.push(
    "",
    "## Summary Metrics",
    `- Tested cases: ${testedCount}/${cases.length}`,
    `- Surviving high-value candidates: ${candidateCount}`,
    "",
  );

  fs.writeFileSync(REPORT_PATH, lines.join("\n"), "utf8");
  console.log(`Wrote ${REPORT_PATH} (${cases.length} cases, ${candidateCount} candidates).`);
}

function runReset(filter) {
  const repoRoot = path.resolve(__dirname, "..");
  const cases = loadCases().filter(
    (c) => !filter || c.folder.startsWith(filter) || c.meta.id.startsWith(filter),
  );
  if (cases.length === 0) {
    console.error(`No matching benchmark cases found for filter: ${filter}`);
    process.exit(1);
  }

  const patterns = cases.map((item) => `benchmarks/cases/${item.folder}/*.mjs`);

  const trackedProc = spawnSync("git", ["ls-files", "--", ...patterns], {
    cwd: repoRoot,
    encoding: "utf8",
  });
  if (trackedProc.status !== 0) {
    console.error("Failed to list tracked benchmark files:", trackedProc.stderr || trackedProc.stdout);
    process.exit(1);
  }
  const trackedFiles = trackedProc.stdout
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (trackedFiles.length > 0) {
    const checkoutProc = spawnSync("git", ["checkout", "--", ...trackedFiles], {
      cwd: repoRoot,
      encoding: "utf8",
    });
    if (checkoutProc.status !== 0) {
      console.error("Failed to reset tracked benchmark files:", checkoutProc.stderr || checkoutProc.stdout);
      process.exit(1);
    }
  }

  const untrackedProc = spawnSync(
    "git",
    ["ls-files", "--others", "--exclude-standard", "--", ...patterns],
    { cwd: repoRoot, encoding: "utf8" },
  );
  const untrackedFiles = (untrackedProc.stdout || "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  for (const relPath of untrackedFiles) {
    const absPath = path.join(repoRoot, relPath);
    if (fs.existsSync(absPath)) fs.unlinkSync(absPath);
  }

  console.log(
    `Reset ${trackedFiles.length} tracked .mjs file(s)` +
      (untrackedFiles.length > 0 ? ` and removed ${untrackedFiles.length} agent-created .mjs file(s)` : "") +
      ` across ${cases.length} case(s) (case.json logs preserved).`,
  );
}

const cmd = process.argv[2] ?? "check";
const arg = process.argv[3];
if (cmd === "check") {
  runCheck();
} else if (cmd === "report") {
  runReport();
} else if (cmd === "reset") {
  runReset(arg);
} else {
  console.error("Usage: node benchmarks/runner.mjs <check|report|reset [case-prefix]>");
  process.exit(1);
}
