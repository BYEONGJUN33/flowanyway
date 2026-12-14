-- FlowAnyway (flowanyway.com) Core Database & Security Schema (v1)
-- Physical separation of Free Public Previews (GEO-indexable) vs. Locked Paid Payloads (RLS-sealed)

create extension if not exists "pgcrypto";
create extension if not exists "vector";

-- 1. User Profiles (GitHub OAuth Only - Zero Password Storage)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  github_username text unique,
  github_created_at timestamptz,
  credit_balance_usd numeric(10, 4) not null default 0.0000 check (credit_balance_usd >= 0),
  earned_balance_usd numeric(10, 4) not null default 0.0000 check (earned_balance_usd >= 0),
  free_trial_claimed boolean not null default false,
  signup_ip_hash text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can read own profile"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id);

-- 2. API Keys (SHA-256 Hash Only - Raw Key Never Stored)
create table if not exists public.api_keys (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  key_prefix text not null,
  key_hash text not null unique,
  label text not null default 'Default MCP Key',
  is_active boolean not null default true,
  last_used_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.api_keys enable row level security;

create policy "Users can view own API key prefixes"
  on public.api_keys for select
  to authenticated
  using (auth.uid() = user_id);

-- 3. Public Solution Previews (Free to Search & GEO-Indexable by ChatGPT/Claude/Perplexity/Google)
create table if not exists public.solutions_public (
  id uuid primary key default gen_random_uuid(),
  author_id uuid references public.profiles(id) on delete set null,
  slug text not null unique,
  title text not null,
  framework text not null,
  version_range text not null,
  error_signature text not null,
  root_cause_summary text not null,
  tier text not null check (tier in ('tier_1_quick', 'tier_2_standard', 'tier_3_deep')),
  price_usd numeric(6, 2) not null check (price_usd in (0.05, 0.20, 0.50, 1.00)),
  estimated_token_savings_usd numeric(6, 2) not null default 2.00,
  success_count integer not null default 1 check (success_count >= 0),
  fail_count integer not null default 0 check (fail_count >= 0),
  success_rate numeric(5, 2) not null default 100.00,
  tags text[] not null default '{}',
  status text not null default 'active' check (status in ('active', 'challenger', 'archived')),
  is_first_party boolean not null default true,
  last_purchased_at timestamptz default now(),
  created_at timestamptz not null default now()
);

create index if not exists idx_solutions_public_status_framework
  on public.solutions_public (status, framework);

alter table public.solutions_public enable row level security;

-- Anyone (including anonymous web crawlers & AI search bots) can read active previews
create policy "Public previews are readable by everyone"
  on public.solutions_public for select
  to anon, authenticated
  using (status in ('active', 'challenger'));

-- 4. Locked Solution Payloads (Physically Separated & Sealed by RLS)
create table if not exists public.solutions_payload (
  solution_id uuid primary key references public.solutions_public(id) on delete cascade,
  problem_before_snippet text not null,
  verified_fix_diff text not null,
  step_by_step_instructions jsonb not null default '[]'::jsonb,
  verification_check text not null,
  gotchas jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.solutions_payload enable row level security;
-- IMPORTANT: Zero client SELECT policies on solutions_payload!
-- Only backend service_role can fetch payload AFTER atomic payment verification.

-- 5. Purchases & Outcome Tracking (Supports Auto-Refund & Survival-of-the-Fittest Pruning)
create table if not exists public.solution_purchases (
  id uuid primary key default gen_random_uuid(),
  buyer_id uuid not null references public.profiles(id) on delete cascade,
  solution_id uuid not null references public.solutions_public(id) on delete restrict,
  amount_paid_usd numeric(6, 2) not null,
  platform_fee_usd numeric(6, 4) not null,
  seller_payout_usd numeric(6, 4) not null,
  outcome text not null default 'pending' check (outcome in ('pending', 'worked', 'failed_refunded')),
  created_at timestamptz not null default now(),
  resolved_at timestamptz,
  unique (buyer_id, solution_id)
);

alter table public.solution_purchases enable row level security;

create policy "Users can view own purchases"
  on public.solution_purchases for select
  to authenticated
  using (auth.uid() = buyer_id);

-- 6. Auto-Archive Stale Solutions Function (180 days without purchase)
create or replace function public.archive_stale_solutions()
returns integer
language plpgsql
security definer
as $$
declare
  archived_cnt integer;
begin
  update public.solutions_public
  set status = 'archived'
  where status in ('active', 'challenger')
    and coalesce(last_purchased_at, created_at) < (now() - interval '180 days');

  get diagnostics archived_cnt = row_count;
  return archived_cnt;
end;
$$;
