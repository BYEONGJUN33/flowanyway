import fs from "node:fs";
import path from "node:path";

const PROJECT_ROOT = path.resolve(import.meta.dirname, "../..");
const RAW_DIR = path.join(PROJECT_ROOT, "data", "raw");
const MINED_ISSUES_PATH = path.join(RAW_DIR, "github_mined_issues_v2.json");

export interface MinedGitHubIssue {
  repo: string;
  framework: string;
  issue_number: number;
  title: string;
  html_url: string;
  comments_count: number;
  body_excerpt: string;
  labels: string[];
}

const TARGET_VIBE_REPOS: Array<{ repo: string; framework: string }> = [
  { repo: "vercel/next.js", framework: "Next.js" },
  { repo: "supabase/supabase-js", framework: "Supabase" },
  { repo: "supabase/ssr", framework: "Supabase SSR" },
  { repo: "tailwindlabs/tailwindcss", framework: "Tailwind CSS" },
  { repo: "modelcontextprotocol/typescript-sdk", framework: "MCP SDK" },
  { repo: "stripe/stripe-node", framework: "Stripe" },
  { repo: "drizzle-team/drizzle-orm", framework: "Drizzle ORM" },
  { repo: "prisma/prisma", framework: "Prisma" },
  { repo: "shadcn-ui/ui", framework: "shadcn/ui" },
  { repo: "better-auth/better-auth", framework: "Better Auth" },
  { repo: "TanStack/query", framework: "TanStack Query" },
  { repo: "trpc/trpc", framework: "tRPC" },
  { repo: "colinhacks/zod", framework: "Zod" },
  { repo: "vercel/ai", framework: "Vercel AI SDK" },
  { repo: "remix-run/react-router", framework: "React Router" },
  { repo: "clerk/javascript", framework: "Clerk Auth" },
  { repo: "resend/resend-node", framework: "Resend" },
  { repo: "pmndrs/zustand", framework: "Zustand" },
  { repo: "react-hook-form/react-hook-form", framework: "React Hook Form" },
  { repo: "honojs/hono", framework: "Hono" },
];

const ERROR_SIGNAL_REGEX =
  /\b(?:error|typeerror|syntaxerror|referenceerror|fail|failed|broken|exception|cannot|undefined|mismatch|invalid|loop|401|403|404|500|hydration|cors|webhook|cookie|rls|build|migration|crash|missing|bug|ts\d{4})\b/i;

export async function mineRealGitHubIssues(maxTotal = 360): Promise<MinedGitHubIssue[]> {
  fs.mkdirSync(RAW_DIR, { recursive: true });

  if (fs.existsSync(MINED_ISSUES_PATH)) {
    const cached = JSON.parse(fs.readFileSync(MINED_ISSUES_PATH, "utf8")) as MinedGitHubIssue[];
    if (cached.length >= 200) {
      console.log(`📦 Loaded ${cached.length} cached modern GitHub issues from data/raw/github_mined_issues_v2.json`);
      return cached.slice(0, maxTotal);
    }
  }

  console.log(`🔎 Mining modern (recent) resolved bug issues from ${TARGET_VIBE_REPOS.length} GitHub repositories...`);
  const collected: MinedGitHubIssue[] = [];

  for (const { repo, framework } of TARGET_VIBE_REPOS) {
    try {
      // sort=updated fetches modern 2025/2026 resolved issues instead of 2018 legacy threads!
      const url = `https://api.github.com/repos/${repo}/issues?state=closed&sort=updated&direction=desc&per_page=100`;
      const res = await fetch(url, {
        headers: {
          Accept: "application/vnd.github+json",
          "User-Agent": "FlowAnyway-RealBug-Miner/2.0",
        },
      });

      if (!res.ok) {
        console.warn(`⚠️ GitHub API ${res.status} on ${repo}`);
        continue;
      }

      const items = (await res.json()) as Array<{
        number: number;
        title: string;
        html_url: string;
        comments: number;
        body?: string | null;
        pull_request?: unknown;
        state_reason?: string | null;
        labels?: Array<{ name?: string }>;
      }>;

      let repoAccepted = 0;
      for (const item of items) {
        if (item.pull_request) continue;
        if (item.state_reason === "not_planned") continue;
        if (!item.title || item.title.length < 15) continue;

        const body = (item.body ?? "").trim();
        if (body.length < 60) continue;

        const combined = `${item.title}\n${body.slice(0, 1200)}`;
        if (!ERROR_SIGNAL_REGEX.test(combined)) continue;

        const labelNames = (item.labels ?? []).map((l) => l.name ?? "").filter(Boolean);
        if (labelNames.some((l) => /feature|enhancement|rfc|duplicate|invalid|spam|wontfix/i.test(l))) {
          continue;
        }

        collected.push({
          repo,
          framework,
          issue_number: item.number,
          title: item.title,
          html_url: item.html_url,
          comments_count: item.comments,
          body_excerpt: body.replace(/\r\n/g, "\n").slice(0, 1400),
          labels: labelNames.slice(0, 5),
        });

        repoAccepted++;
        if (repoAccepted >= 20) break;
      }

      console.log(`   ✅ ${repo}: mined ${repoAccepted} modern resolved bug issues`);
    } catch (err) {
      console.warn(`   ⚠️ Error mining ${repo}:`, err instanceof Error ? err.message : err);
    }
  }

  // Interleave evenly across all 20 frameworks
  const byFramework = new Map<string, MinedGitHubIssue[]>();
  for (const item of collected) {
    const arr = byFramework.get(item.framework) ?? [];
    arr.push(item);
    byFramework.set(item.framework, arr);
  }
  const interleaved: MinedGitHubIssue[] = [];
  let round = 0;
  while (interleaved.length < collected.length) {
    let added = false;
    for (const arr of byFramework.values()) {
      if (round < arr.length) {
        interleaved.push(arr[round]!);
        added = true;
      }
    }
    if (!added) break;
    round++;
  }

  fs.writeFileSync(MINED_ISSUES_PATH, JSON.stringify(interleaved, null, 2), "utf8");
  console.log(`🎯 Total modern GitHub bug issues mined & interleaved: ${interleaved.length}`);
  return interleaved.slice(0, maxTotal);
}
