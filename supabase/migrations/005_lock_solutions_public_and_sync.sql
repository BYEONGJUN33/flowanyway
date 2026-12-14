-- Migration 005: Seal public.solutions_public from direct anon/authenticated PostgREST reads
-- and synchronize live DB schema with git migrations.
--
-- IMPORTANT DEPLOYMENT ORDER:
-- 1. Deploy web/src/lib/data.ts using SUPABASE_SERVICE_ROLE_KEY (service_role) FIRST.
-- 2. Only AFTER Vercel Production deployment is READY, execute this migration.

-- Ensure migration 003 table & function search_path hardening are recorded idempotently
create table if not exists public.processed_webhook_events (
  webhook_id text primary key,
  provider text not null default 'polar',
  event_type text not null,
  user_id uuid references public.profiles(id) on delete set null,
  credited_usd numeric(10, 4) not null default 0,
  created_at timestamptz not null default now()
);

alter table public.processed_webhook_events enable row level security;

alter function public.archive_stale_solutions() set search_path = '';

-- Seal solutions_public so unauthenticated/client PostgREST calls cannot bypass
-- FlowAnyway's preview sanitizer or read internal columns (root_cause_summary, verification, counters).
drop policy if exists "Public previews are readable by everyone" on public.solutions_public;
revoke select on public.solutions_public from anon, authenticated;
grant select on public.solutions_public to service_role;
