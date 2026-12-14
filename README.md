# FlowAnyway (`flowanyway.com`)

> *"Bug hit? Keep your coding flow, anyway."*
> Verified bug-fix cache & MCP marketplace for vibe coders and AI agents.

## Project Structure

- `src/security/scanner.ts` — Hard-reject Secret Leak, Prompt Injection, and Malicious Shell Command scanner + 256-bit API Key SHA-256 hashing + `<FLOWANYWAY_VERIFIED_PATCH_DATA>` human-approval safety envelope.
- `src/seed-factory/generate.ts` — Claude API automated seed factory producing schema-validated, security-scanned patches split into free public previews (`data/solutions_public.json`) and sealed paid payloads (`data/solutions_payload.json`).
- `src/mcp/server.ts` — FlowAnyway MCP stdio server exposing `search_solutions` (free), `unlock_solution` (free-trial/credit gated), `report_solution_outcome` (100% auto-refund on fail & <60% auto-archive), and `publish_solution` (security-gated).
- `supabase/migrations/001_init_flowanyway.sql` — Supabase PostgreSQL + `pgvector` schema with strict Row Level Security (RLS) separating public GEO previews from sealed payloads.

## Quick Commands

```bash
npm run test:security   # Run security & prompt-injection self-tests
npm run seed:generate   # Generate & verify seed bug solutions via Claude API (.env.local)
npm run mcp:demo        # Run end-to-end AI agent MCP simulation
npm run typecheck       # Run TypeScript strict check
```
