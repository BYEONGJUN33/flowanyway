-- Migration 004: Critical RPC Security Hardening, Atomic Credit Adjustments, and Search Miss Telemetry
-- Run this immediately in Supabase SQL Editor!

-- 1. CRITICAL SECURITY FIX: Revoke public/anon/authenticated EXECUTE on SECURITY DEFINER RPCs.
-- Only the Next.js backend (using service_role) may call balance-mutating or admin functions.
revoke all on function public.unlock_solution_atomic(uuid, uuid) from public, anon, authenticated;
grant execute on function public.unlock_solution_atomic(uuid, uuid) to service_role;

revoke all on function public.archive_stale_solutions() from public, anon, authenticated;
grant execute on function public.archive_stale_solutions() to service_role;

-- 2. Atomic credit adjustment RPC (used by Polar order.paid, order.refunded, and failed-fix restoration).
-- Prevents read-modify-write race conditions and clamps balance at >= 0.0000 on clawbacks.
create or replace function public.adjust_credit_balance_atomic(
  p_user_id uuid,
  p_delta_usd numeric
)
returns table (
  ok boolean,
  new_balance_usd numeric
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_next numeric(10, 4);
begin
  update public.profiles
  set credit_balance_usd = greatest(0.0000, round(credit_balance_usd + p_delta_usd, 4))
  where id = p_user_id
  returning credit_balance_usd into v_next;

  if not found then
    return query select false, 0.0000::numeric;
    return;
  end if;

  return query select true, v_next;
end;
$$;

revoke all on function public.adjust_credit_balance_atomic(uuid, numeric) from public, anon, authenticated;
grant execute on function public.adjust_credit_balance_atomic(uuid, numeric) to service_role;

-- 3. Search Miss / Hit Telemetry Table (server-scrubbed queries only, strictly backend-readable).
create table if not exists public.search_logs (
  id uuid primary key default gen_random_uuid(),
  query_sanitized text not null,
  framework_filter text,
  matches_count integer not null default 0,
  top_confidence numeric(5, 4) not null default 0,
  top_solution_slug text,
  is_miss boolean not null default true,
  user_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_search_logs_miss_created
  on public.search_logs (is_miss, created_at desc);

alter table public.search_logs enable row level security;
-- Zero client policies: accessible strictly by backend service_role.
