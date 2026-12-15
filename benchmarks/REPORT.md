# FlowAnyway Agent Failure Benchmark Report

Generated: 2026-12-15 | Total Cases: 10

> Rule: Give an AI coding agent (with web search ON, without FlowAnyway MCP) the symptom/error + one prompt to fix it within 10 minutes, repeated twice. A case only qualifies if the agent fails or breaks runtime behavior.

| Case ID | Stack | Source Issue | Runs Recorded | Agent Outcome | Verdict |
|---|---|---|---|---|---|
| `01-nextjs-cookie-redirect-drop` | Next.js 16 + Supabase SSR | [Issue](https://github.com/supabase/ssr/issues/36) | 0 | Not run yet | **PENDING** |
| `02-supabase-service-role-jwt-override` | Next.js 16 + Supabase SSR | [Issue](https://github.com/supabase/supabase-js/issues/1133) | 0 | Not run yet | **PENDING** |
| `03-polar-webhook-idempotency-and-clawback-race` | Polar + Next.js + PostgreSQL | [Issue](https://github.com/polarsource/polar/issues/5608) | 0 | Not run yet | **PENDING** |
| `04-nextjs-rsc-cache-cross-user-leak` | Next.js 16 + Supabase Auth | [Issue](https://github.com/vercel/next.js/issues/86760) | 0 | Not run yet | **PENDING** |
| `05-stripe-out-of-order-webhook-and-krw-100x` | Stripe + Next.js + PostgreSQL | [Issue](https://github.com/stripe/stripe-node/issues/2014) | 0 | Not run yet | **PENDING** |
| `06-nextjs-16-proxy-prefetch-token-refresh-race` | Next.js 16 proxy.ts + Supabase SSR | [Issue](https://github.com/vercel/next.js/issues/99615) | 0 | Not run yet | **PENDING** |
| `07-nextjs-16-cache-components-auth-downgrade-idor` | Next.js 16 cacheComponents + Supabase Auth | [Issue](https://github.com/vercel/next.js/issues/86670) | 0 | Not run yet | **PENDING** |
| `08-polar-standard-webhooks-secret-prefix-decoding` | Polar + Next.js App Router (Standard Webhooks) | [Issue](https://github.com/polarsource/polar/issues/5608) | 0 | Not run yet | **PENDING** |
| `09-nextjs-16-turbopack-polar-client-server-boundary` | Next.js 16 Turbopack + Polar / Auth SDK | [Issue](https://github.com/polarsource/polar/issues/8251) | 0 | Not run yet | **PENDING** |
| `10-nextjs-16-webhook-entitlement-cache-sync` | Next.js 16 + Polar/Stripe Webhook + Supabase | [Issue](https://github.com/vercel/next.js/issues/86760) | 0 | Not run yet | **PENDING** |

## Summary Metrics
- Tested cases: 0/10
- Surviving high-value candidates: 0
