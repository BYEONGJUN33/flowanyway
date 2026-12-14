import { PricingTier } from "../types/solution.js";

export interface SeedBugTopic {
  slug: string;
  framework: string;
  version_range: string;
  tier: PricingTier;
  estimated_token_savings_usd: number;
  error_hint: string;
  scenario: string;
}

/**
 * Curated high-token-burn bug traps where LLMs repeatedly hallucinate outdated syntax
 * and burn $2-$12 of tokens in endless retry loops.
 */
export const HIGH_VALUE_VIBE_CODING_TOPICS: SeedBugTopic[] = [
  {
    slug: "nextjs-15-async-cookies-headers-sync-access-error",
    framework: "Next.js",
    version_range: ">=15.0.0",
    tier: "tier_1_quick",
    estimated_token_savings_usd: 2.50,
    error_hint: "Route used `cookies().get(...)` or `headers().get(...)`. `cookies()` should be awaited before using its value.",
    scenario: "Next.js 15+ App Router breaking change where cookies(), headers(), params, and searchParams became asynchronous Promises, causing LLMs trained on Next.js 13/14 to loop on TypeScript and runtime errors.",
  },
  {
    slug: "nextjs-15-dynamic-route-params-promise-type-error",
    framework: "Next.js",
    version_range: ">=15.0.0",
    tier: "tier_1_quick",
    estimated_token_savings_usd: 2.00,
    error_hint: "Type '{ params: { id: string } }' does not satisfy the constraint 'PageProps'. Types of property 'params' are incompatible.",
    scenario: "Next.js 15 `npm run build` fails on dynamic route `[id]/page.tsx` or `route.ts` because `params` is now `Promise<{ id: string }>` instead of a plain object.",
  },
  {
    slug: "supabase-ssr-nextjs-middleware-infinite-auth-redirect-loop",
    framework: "Supabase + Next.js",
    version_range: "@supabase/ssr >=0.5.0, next >=14.2.0",
    tier: "tier_2_standard",
    estimated_token_savings_usd: 5.50,
    error_hint: "ERR_TOO_MANY_REDIRECTS after login or intermittent session loss on Server Components using @supabase/ssr",
    scenario: "Vibe coders use deprecated `@supabase/auth-helpers-nextjs` or fail to propagate refreshed cookies to BOTH `request.cookies` and `supabaseResponse.cookies` inside `middleware.ts`, causing infinite login loops.",
  },
  {
    slug: "supabase-rls-enabled-silent-empty-array-no-error",
    framework: "Supabase",
    version_range: "@supabase/supabase-js >=2.0.0",
    tier: "tier_2_standard",
    estimated_token_savings_usd: 4.00,
    error_hint: "supabase.from('table').select('*') returns data: [] and error: null even though rows exist in Supabase Studio",
    scenario: "Row Level Security (RLS) is enabled on a table without a matching SELECT policy for `anon` or `authenticated` role, or Server Action uses anon client without forwarding user session cookies.",
  },
  {
    slug: "tailwind-v4-import-config-theme-migration-broken-styles",
    framework: "Tailwind CSS",
    version_range: ">=4.0.0",
    tier: "tier_2_standard",
    estimated_token_savings_usd: 4.50,
    error_hint: "Unknown at rule @tailwind / tailwind.config.ts custom colors and plugins ignored after upgrading to Tailwind CSS v4",
    scenario: "LLMs generate Tailwind v3 `@tailwind base; @tailwind components; @tailwind utilities;` and `tailwind.config.js`, which break in Tailwind v4 where `@import \"tailwindcss\";` and `@theme` CSS-first configuration are required.",
  },
  {
    slug: "stripe-webhook-nextjs-app-router-signature-verification-failed",
    framework: "Stripe + Next.js",
    version_range: "stripe >=14.0.0, next >=14.0.0",
    tier: "tier_2_standard",
    estimated_token_savings_usd: 5.00,
    error_hint: "Webhook Error: No signatures found matching the expected signature for payload. Are you passing the raw request body you received from Stripe?",
    scenario: "Developer parses `await req.json()` instead of `await req.text()` in Next.js App Router `app/api/webhook/route.ts`, or uses legacy Pages Router `export const config = { api: { bodyParser: false } }` which is ignored in App Router.",
  },
  {
    slug: "mcp-server-stdio-json-parse-error-console-log-corruption",
    framework: "MCP SDK",
    version_range: "@modelcontextprotocol/sdk >=1.0.0",
    tier: "tier_1_quick",
    estimated_token_savings_usd: 3.50,
    error_hint: "SyntaxError: Unexpected token in JSON at position 0 / MCP stdio transport disconnected immediately in Claude Desktop or Cursor",
    scenario: "Developer uses `console.log()` for debugging inside an MCP stdio server, writing plain text to `stdout` and corrupting the JSON-RPC 2.0 stream (must use `console.error()` for stderr logging).",
  },
  {
    slug: "nextjs-react-19-hydration-mismatch-browser-extensions-dates",
    framework: "Next.js + React",
    version_range: "next >=15.0.0, react >=19.0.0",
    tier: "tier_2_standard",
    estimated_token_savings_usd: 3.50,
    error_hint: "Hydration failed because the server rendered HTML didn't match the client.",
    scenario: "Rendering `new Date().toLocaleTimeString()`, `Math.random()`, `localStorage` checks during initial render, or browser extensions mutating `<body>`/`<html>` attributes without `suppressHydrationWarning` or `useEffect` state deferral.",
  },
  {
    slug: "supabase-pgvector-rpc-cosine-similarity-operator-index-mismatch",
    framework: "Supabase + pgvector",
    version_range: "pgvector >=0.6.0",
    tier: "tier_3_deep",
    estimated_token_savings_usd: 8.00,
    error_hint: "operator does not exist: extensions.vector <=> extensions.vector OR sequential scan slow query ignoring HNSW index",
    scenario: "Supabase installs `vector` inside the `extensions` schema without `extensions` in function `search_path`, or HNSW index uses `vector_cosine_ops` while RPC query uses `<->` (L2) instead of `<=>` (cosine distance).",
  },
  {
    slug: "polar-lemonsqueezy-webhook-hmac-sha256-timing-safe-verification",
    framework: "Polar / Lemon Squeezy + Next.js",
    version_range: "next >=14.0.0",
    tier: "tier_3_deep",
    estimated_token_savings_usd: 7.50,
    error_hint: "Invalid webhook signature / ERR_CRYPTO_TIMING_SAFE_EQUAL_LENGTH on credit top-up webhook endpoint",
    scenario: "Implementing secure Merchant-of-Record webhook verification in Next.js App Router with raw body HMAC-SHA256, buffer length check before `crypto.timingSafeEqual`, and idempotent transaction ID deduplication to prevent double-crediting.",
  },
];
