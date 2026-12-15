-- Migration 006: 90-day search_logs retention job (pg_cron) and hand-crafted symptom-only public titles
-- Synchronizes Privacy Policy 90-day retention commitment and eliminates title spoilers.

-- 1. Automated 90-day search_logs cleanup function (locked strictly to service_role / postgres cron)
create or replace function public.prune_old_search_logs()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  deleted_cnt integer;
begin
  delete from public.search_logs
  where created_at < (now() - interval '90 days');
  get diagnostics deleted_cnt = row_count;
  return deleted_cnt;
end;
$$;

revoke all on function public.prune_old_search_logs() from public, anon, authenticated;
grant execute on function public.prune_old_search_logs() to service_role;

-- 2. Enable pg_cron (if available) and schedule daily 03:00 UTC cleanup
create extension if not exists pg_cron with schema pg_catalog;
do $$
begin
  if exists (select 1 from pg_namespace where nspname = 'cron') then
    perform cron.unschedule(jobid) from cron.job where jobname = 'prune-search-logs-90d';
    perform cron.schedule('prune-search-logs-90d', '0 3 * * *', 'select public.prune_old_search_logs();');
  end if;
end $$;

-- 3. Update all 105 public titles to clean, complete, symptom-only headlines
update public.solutions_public set title = 'Next.js 15 dynamic route params fail PageProps type check during next build' where slug = 'nextjs-15-dynamic-route-params-promise-type-error';
update public.solutions_public set title = 'Tailwind CSS v4 upgrade breaks PostCSS build and ignores tailwind.config.ts' where slug = 'tailwind-v4-import-config-theme-migration-broken-styles';
update public.solutions_public set title = 'Supabase query returns empty array with no error when RLS is enabled' where slug = 'supabase-rls-enabled-silent-empty-array-no-error';
update public.solutions_public set title = 'Supabase SSR Next.js middleware causes infinite auth redirect loop (ERR_TOO_MANY_REDIRECTS)' where slug = 'supabase-ssr-nextjs-middleware-infinite-auth-redirect-loop';
update public.solutions_public set title = 'Supabase pgvector RPC ignores HNSW index or fails with operator does not exist' where slug = 'supabase-pgvector-rpc-cosine-similarity-operator-index-mismatch';
update public.solutions_public set title = 'Expo SDK 53 Metro bundle fails on ws/lib/stream.js Node stream import with supabase-js' where slug = 'expo-sdk-53-supabase-ws-stream-import-metro-package-exports';
update public.solutions_public set title = 'Tailwind CSS v4 throws "Cannot apply unknown utility class" in separate CSS files' where slug = 'tailwind-v4-apply-unknown-utility-use-reference';
update public.solutions_public set title = 'tRPC wsLink drops lastEventId after an untracked event and fails to resume on reconnect' where slug = 'trpc-wslink-preserve-last-event-id-after-untracked-event';
update public.solutions_public set title = 'Zod TypeScript error TS2339: Property ''nonnullable'' does not exist on ZodNullable' where slug = 'zod-revert-nullable-use-unwrap-no-nonnullable';
update public.solutions_public set title = 'SvelteKit throws "Cache-Control header is already set" during Supabase SSR auth' where slug = 'sveltekit-supabase-ssr-setheaders-already-set-signinwithotp';
update public.solutions_public set title = 'Next.js auth middleware breaks /_next/static CSS, images, and API routes with HTML redirects' where slug = 'nextjs-middleware-matcher-breaking-static-assets-and-api';
update public.solutions_public set title = 'Next.js Server Action redirect() fails silently when invoked inside a try/catch block' where slug = 'nextjs-server-action-redirect-caught-inside-try-catch';
update public.solutions_public set title = 'Tailwind CSS dynamic template-literal classes (bg-${color}-500) produce missing styles' where slug = 'tailwind-v4-dynamic-class-interpolation-purged-missing-styles';
update public.solutions_public set title = 'shadcn/ui Radix Dialog logs console error: DialogContent requires a DialogTitle' where slug = 'shadcn-dialog-missing-dialogtitle-accessibility-error';
update public.solutions_public set title = 'Prisma exhausts database connections ("too many clients already") during Next.js dev hot reload' where slug = 'prisma-nextjs-hot-reload-too-many-database-connections-singleton';
update public.solutions_public set title = 'Vercel AI SDK v5 throws "result.toDataStreamResponse is not a function" in chat routes' where slug = 'vercel-ai-sdk-v5-usechat-todatastreamresponse-migration';
update public.solutions_public set title = 'SVGR .svg component imports fail with invalid element type under Next.js Turbopack' where slug = 'nextjs-turbopack-svg-svgr-webpack-config-ignored';
update public.solutions_public set title = 'Next.js production build fails on useSearchParams() missing Suspense boundary' where slug = 'nextjs-usesearchparams-missing-suspense-boundary-build-error';
update public.solutions_public set title = 'Next.js 15 Client Component throws error on direct params property access' where slug = 'nextjs-15-client-component-use-params-promise-unwrap';
update public.solutions_public set title = 'Next.js App Router throws "ReferenceError: window is not defined" on browser-only libraries' where slug = 'nextjs-server-component-window-is-not-defined-third-party-lib';
update public.solutions_public set title = 'Next.js hydration mismatch error on dates, random values, or browser storage during SSR' where slug = 'nextjs-hydration-mismatch-dates-random-client-only-values';
update public.solutions_public set title = 'Next.js App Router API route blocked by browser CORS preflight policy' where slug = 'nextjs-app-router-cors-options-preflight-blocked';
update public.solutions_public set title = 'Next.js build warns "metadataBase property in metadata export is not set" for Open Graph URLs' where slug = 'nextjs-metadatabase-missing-opengraph-url-warning-error';
update public.solutions_public set title = 'Next.js 15 runtime error on synchronous cookies() or headers() access' where slug = 'nextjs-15-async-cookies-headers-sync-access-without-secret-leak';
update public.solutions_public set title = 'Background analytics and logging fetches silently drop on Vercel Serverless routes' where slug = 'nextjs-15-after-api-background-logging-on-serverless';
update public.solutions_public set title = 'Supabase OAuth callback fails with "both auth code and code verifier should be non-empty"' where slug = 'supabase-oauth-pkce-code-verifier-missing-callback-route';
update public.solutions_public set title = 'Supabase Storage upload fails with 403 "new row violates row-level security policy"' where slug = 'supabase-storage-upload-rls-policy-storage-objects-403';
update public.solutions_public set title = 'Supabase service_role server client unexpectedly blocked by RLS policies' where slug = 'supabase-service-role-client-rls-override-by-user-jwt';
update public.solutions_public set title = 'supabase-js insert/update fails TypeScript check: argument not assignable to type ''never''' where slug = 'supabase-typescript-generated-types-never-on-insert-update';
update public.solutions_public set title = 'Supabase Edge Function fails browser CORS preflight with FunctionsFetchError' where slug = 'supabase-edge-function-cors-preflight-options-error';
update public.solutions_public set title = 'Tailwind CSS v4 dark: utilities ignore the .dark class set by next-themes' where slug = 'tailwind-v4-dark-mode-class-selector-custom-variant';
update public.solutions_public set title = 'Supabase signUp and OAuth fail with "Database error saving new user"' where slug = 'supabase-auth-users-trigger-signup-database-error-saving-new-user';
update public.solutions_public set title = 'process.env secret evaluates to undefined (401 Unauthorized) in Next.js Client Components' where slug = 'nextjs-client-component-importing-server-only-env-secret-undefined';
update public.solutions_public set title = 'Hydration error "<button> cannot be a descendant of <button>" with shadcn DialogTrigger' where slug = 'shadcn-hydration-error-button-nested-inside-dialogtrigger';
update public.solutions_public set title = 'Supabase SSR auth guard logs insecure user object warning in Next.js middleware' where slug = 'supabase-ssr-getuser-vs-getsession-security-spoofing-trap';
update public.solutions_public set title = 'Lemon Squeezy webhook throws ERR_CRYPTO_TIMING_SAFE_EQUAL_LENGTH in Next.js' where slug = 'lemonsqueezy-webhook-hmac-sha256-timingsafeequal-length-guard';
update public.solutions_public set title = 'Stripe webhook fails with StripeSignatureVerificationError in Next.js App Router' where slug = 'stripe-webhook-nextjs-app-router-raw-body-signature-verification';
update public.solutions_public set title = 'Concurrent Stripe/Polar webhook retries double-credit user balance in PostgreSQL' where slug = 'payment-webhook-idempotency-duplicate-credit-double-spend-prevention';
update public.solutions_public set title = 'Tailwind CSS v4 font-sans ignores next/font Google font and renders system fallback font' where slug = 'tailwind-v4-nextjs-google-font-css-variable-theme-inline';
update public.solutions_public set title = 'Prisma throws outdated cached client initialization error on Vercel deployments' where slug = 'prisma-vercel-build-cached-client-outdated-postinstall-generate';
update public.solutions_public set title = 'Drizzle postgres-js throws "prepared statement does not exist / already exists" on Supabase pooler' where slug = 'drizzle-orm-postgres-js-supabase-pooler-prepared-statements-error';
update public.solutions_public set title = 'MCP server fails to launch on Windows with "Error: spawn npx ENOENT" in Claude Desktop and Cursor' where slug = 'mcp-windows-claude-desktop-cursor-npx-spawn-enoent';
update public.solutions_public set title = 'Supabase cross-device email confirmation fails with AuthPKCECodeVerifierMissingError' where slug = 'supabase-email-confirmation-redirect-token-hash-verifyotp';
update public.solutions_public set title = 'Drizzle ORM throws "No transactions support in neon-http driver" on Neon' where slug = 'drizzle-orm-serverless-neon-websocket-vs-http-edge-connection';
update public.solutions_public set title = 'Prisma throws "prepared statement already exists" (42P05) on Supabase Transaction Pooler' where slug = 'prisma-supabase-pgbouncer-prepared-statement-already-exists-42p05';
update public.solutions_public set title = 'Auth.js v5 crashes Edge Middleware: PrismaClient cannot run in Vercel Edge Functions' where slug = 'authjs-v5-nextjs-edge-middleware-prisma-adapter-node-crash';
update public.solutions_public set title = 'Polar webhook fails with WebhookVerificationError in Next.js App Router' where slug = 'polar-sh-nextjs-webhook-standard-webhooks-validateevent';
update public.solutions_public set title = 'OpenAI Structured Outputs returns 400 Invalid schema error on nested JSON objects' where slug = 'openai-structured-outputs-json-schema-additionalproperties-required-400';
update public.solutions_public set title = 'Better Auth returns 403 "Invalid origin" on Vercel preview deployment URLs' where slug = 'better-auth-vercel-preview-trusted-origins-cors-csrf-error';
update public.solutions_public set title = 'Clerk webhook returns 401/404 or Svix WebhookVerificationError in Next.js App Router' where slug = 'clerk-webhook-nextjs-svix-signature-verification-401-middleware';
update public.solutions_public set title = 'Claude API returns 400 invalid_request_error when combining extended thinking with tool_choice' where slug = 'anthropic-claude-extended-thinking-forced-tool-choice-400-error';
update public.solutions_public set title = 'Empty numeric input silently submits as 0 instead of failing validation in Zod + React Hook Form' where slug = 'zod-react-hook-form-empty-number-input-coerced-to-zero';
update public.solutions_public set title = 'Next.js standalone Docker container returns 404 for /_next/static and /public assets' where slug = 'nextjs-docker-standalone-missing-public-static-assets-404';
update public.solutions_public set title = 'Long-running AI API routes fail with 504 FUNCTION_INVOCATION_TIMEOUT on Vercel' where slug = 'vercel-serverless-maxduration-504-gateway-timeout-ai-route';
update public.solutions_public set title = 'PostgreSQL JSONB text filter ignores GIN index and runs slow sequential scan' where slug = 'postgresql-jsonb-containment-gin-index-slow-query-optimization';
update public.solutions_public set title = 'Next.js AI SSE stream buffers and arrives all at once behind Nginx or reverse proxy' where slug = 'nextjs-ai-streaming-sse-buffered-not-streaming-in-production';
update public.solutions_public set title = 'Unresponsive fetch requests hang API routes or leak timeout timers in Node.js' where slug = 'fetch-abortcontroller-timeout-memory-leak-cleanup-typescript';
update public.solutions_public set title = 'TypeScript error TS2835 on relative imports under NodeNext / Node16 ESM resolution' where slug = 'typescript-nodenext-esm-relative-import-missing-js-extension';
update public.solutions_public set title = 'Zustand persist middleware triggers React hydration mismatch error in Next.js App Router' where slug = 'zustand-nextjs-ssr-persist-middleware-hydration-mismatch';
update public.solutions_public set title = 'TanStack Query v5 TypeScript error: ''onSuccess'' does not exist on useQuery options' where slug = 'tanstack-query-v5-usequery-onsuccess-onerror-removed-migration';
update public.solutions_public set title = 'Resend API returns 403 validation_error when sending emails to external recipients' where slug = 'resend-react-email-nextjs-edge-render-domain-verification-403';
update public.solutions_public set title = 'Next.js Server Action validation errors collapse into generic digest error in production' where slug = 'nextjs-server-action-unhandled-error-leaks-generic-digest-in-prod';
update public.solutions_public set title = 'React 19 TypeScript error: Property ''ref'' does not exist on IntrinsicAttributes' where slug = 'react-19-ref-as-prop-forwardref-deprecation-typescript-types';
update public.solutions_public set title = 'Next.js Parallel Route @modal returns 404 Not Found on browser hard refresh' where slug = 'nextjs-parallel-intercepting-modal-route-hard-refresh-404';
update public.solutions_public set title = 'Supabase Realtime postgres_changes payload.old only includes primary key on UPDATE/DELETE' where slug = 'supabase-realtime-postgres-changes-missing-old-record-replica-identity';
update public.solutions_public set title = 'Private Supabase Storage signed URLs fail with 400 Bad Request in next/image' where slug = 'supabase-storage-signed-url-nextjs-image-cache-expiration-400';
update public.solutions_public set title = 'Stripe checkout overcharges 100x on zero-decimal currencies such as JPY and KRW' where slug = 'stripe-decimal-zero-decimal-currency-jpy-krw-100x-overcharge-bug';
update public.solutions_public set title = 'Supabase RLS fails with 42P17 "infinite recursion detected in policy" on membership table' where slug = 'supabase-rls-infinite-recursion-detected-in-policy-for-relation';
update public.solutions_public set title = 'Stripe Customer Portal cancellation revokes user access immediately instead of at period end' where slug = 'stripe-subscription-cancel-at-period-end-vs-immediate-webhook-trap';
update public.solutions_public set title = 'React useEffect fetch race condition causes stale responses to overwrite newer UI state' where slug = 'react-useeffect-fetch-race-condition-stale-response-overwrite';
update public.solutions_public set title = 'Supabase RLS policy triggers slow per-row evaluation (auth_rls_initplan performance warning)' where slug = 'supabase-rls-slow-auth-uid-per-row-select-subquery-initplan';
update public.solutions_public set title = 'Serverless MCP server fails with 400 "No transport found for sessionId" across instances' where slug = 'mcp-server-sse-streamable-http-stateless-serverless-transport';
update public.solutions_public set title = 'Claude prompt caching reports 0 cache_creation_input_tokens and 0 cache_read_input_tokens' where slug = 'claude-api-prompt-caching-cache-control-ephemeral-minimum-tokens';
update public.solutions_public set title = 'tailwind-merge cn() silently strips custom font-size classes next to text color classes' where slug = 'tailwind-merge-clsx-cn-custom-font-size-color-conflict';
update public.solutions_public set title = 'Vitest fails to resolve Next.js @/ path aliases with "Failed to resolve import"' where slug = 'vitest-nextjs-path-alias-tsconfig-paths-cannot-find-module-at-slash';
update public.solutions_public set title = 'Node.js crypto HMAC verification throws ERR_CRYPTO_TIMING_SAFE_EQUAL_LENGTH' where slug = 'nodejs-crypto-hmac-webhook-utf8-vs-hex-base64-encoding-bug';
update public.solutions_public set title = 'Unchecked res.json() cast causes runtime TypeError on unexpected API error payloads' where slug = 'typescript-json-parse-unknown-zod-safe-api-response-validation';
update public.solutions_public set title = 'OpenAI Embeddings API returns 400 maximum context length 8192 tokens error on batch input' where slug = 'openai-embeddings-token-limit-8192-chunking-batch-input-400';
update public.solutions_public set title = 'MCP server tool errors return bare unactionable failures to coding agents' where slug = 'mcp-tool-error-handling-iserror-true-vs-throwing-jsonrpc-exception';
update public.solutions_public set title = 'GitHub Actions setup-node@v4 fails with pnpm not found or missing lockfile in monorepo' where slug = 'github-actions-pnpm-npm-cache-monorepo-lockfile-not-found';
update public.solutions_public set title = 'Playwright CI fails with 60s webServer timeout or port 3000 already in use on Next.js' where slug = 'playwright-nextjs-ci-port-3000-webserver-timeout-reuseexistingserver';
update public.solutions_public set title = 'Cloudflare Workers throws "Buffer is not defined" or "No such module node:crypto"' where slug = 'cloudflare-workers-nextjs-nodejs-compat-buffer-crypto-not-defined';
update public.solutions_public set title = 'Sonner toast() executes with no console errors but displays no notification on screen' where slug = 'shadcn-sonner-toast-not-showing-missing-toaster-in-root-layout';
update public.solutions_public set title = 'Upstash Ratelimit breaks in Next.js 15 middleware: Property ''ip'' does not exist on NextRequest' where slug = 'upstash-redis-ratelimit-nextjs-middleware-ip-spoofing-x-forwarded-for';
update public.solutions_public set title = 'Rendered Markdown/MDX headings, lists, and blockquotes appear unstyled in Tailwind CSS v4' where slug = 'tailwindcss-prose-typography-missing-markdown-headings-lists-reset';
update public.solutions_public set title = 'Pressing Enter during Korean/Japanese IME composition causes double submit in React textarea' where slug = 'react-textarea-enter-submit-ime-korean-japanese-composition-duplicate';
update public.solutions_public set title = 'Auth cookies set in Next.js middleware are dropped on redirect responses' where slug = 'nextjs-cookies-not-persisting-route-handler-redirect-response';
update public.solutions_public set title = 'Browser S3/R2 presigned PUT upload fails with 403 SignatureDoesNotMatch or CORS error' where slug = 's3-r2-presigned-put-url-browser-upload-cors-signaturedoesnotmatch';
update public.solutions_public set title = 'Browser blocks fetch with credentials: ''include'' due to wildcard CORS origin header' where slug = 'cors-credentials-include-wildcard-origin-blocked-by-browser';
update public.solutions_public set title = 'PostgreSQL cursor pagination silently skips or duplicates rows sharing identical created_at' where slug = 'postgresql-uuid-v4-vs-timestamptz-cursor-pagination-duplicate-skip-rows';
update public.solutions_public set title = 'Next.js Route Handler crashes with "edge runtime does not support Node.js ''fs'' module"' where slug = 'nextjs-api-route-edge-vs-nodejs-runtime-fs-crypto-stream-crash';
update public.solutions_public set title = 'Untrusted MDX content executes arbitrary JavaScript in next-mdx-remote (CVE-2026-0969)' where slug = 'nextjs-mdx-remote-rsc-cve-arbitrary-js-execution-blockJS';
update public.solutions_public set title = 'Shared Zod environment validation throws ZodError for server secrets in browser bundle' where slug = 'typescript-env-validation-zod-startup-fail-fast-server-client-split';
update public.solutions_public set title = 'Hono RPC client resolves to ''unknown'' (TS18046) and loses route type inference' where slug = 'hono-rpc-hc-client-type-inference-lost-chained-routes';
update public.solutions_public set title = 'React Router v7 fails TypeScript check with TS2307 "Cannot find module ''./+types/home''"' where slug = 'react-router-v7-loader-action-params-typegen-route-types';
update public.solutions_public set title = 'Node.js fetch fails with "unable to get local issuer certificate" behind corporate TLS proxy' where slug = 'nodejs-fetch-self-signed-cert-corporate-proxy-unable-to-get-issuer';
update public.solutions_public set title = 'Next.js auth middleware causes ERR_TOO_MANY_REDIRECTS infinite loop on login routes' where slug = 'nextjs-middleware-infinite-redirect-loop-login-route-not-excluded';
update public.solutions_public set title = 'Concurrent Next.js requests leak one user''s private cached data to another user' where slug = 'nextjs-fetch-cache-authorization-cookie-leak-across-users';
update public.solutions_public set title = 'Node.js child_process.exec() vulnerable to shell command injection and argument splitting' where slug = 'nodejs-child-process-exec-command-injection-vs-execfile-args-array';
update public.solutions_public set title = 'MCP stdio server reads process.env keys as undefined when launched by Claude Desktop or Cursor' where slug = 'claude-code-cursor-mcp-env-vars-not-loaded-from-project-dotenv';
update public.solutions_public set title = 'Prisma interactive transaction fails with P2028 "Transaction already closed" during API calls' where slug = 'prisma-transaction-interactive-timeout-p2028-external-api-call';
update public.solutions_public set title = 'Supabase Security Advisor flags lint 0013 rls_disabled_in_public on exposed tables' where slug = 'supabase-anon-key-vs-publishable-key-rls-bypass-check-audit';
update public.solutions_public set title = 'Next.js error.tsx "Try again" button fails to recover after an async Server Component error' where slug = 'nextjs-suspense-streaming-error-boundary-error-tsx-recovery';
update public.solutions_public set title = 'Out-of-order Stripe subscription webhooks silently lose state updates' where slug = 'stripe-webhook-events-out-of-order-delivery-subscription-created-updated';
update public.solutions_public set title = 'Next.js Edge Middleware fails with "edge runtime does not support Node.js ''crypto'' module"' where slug = 'jwt-jose-nextjs-edge-middleware-jsonwebtoken-node-crypto-error';
