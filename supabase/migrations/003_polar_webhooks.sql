-- Migration 003: Idempotent Polar.sh Webhook Event Ledger
-- Prevents concurrent webhook retries from double-crediting a user balance

create table if not exists public.processed_webhook_events (
  webhook_id text primary key,
  provider text not null default 'polar',
  event_type text not null,
  user_id uuid references public.profiles(id) on delete set null,
  credited_usd numeric(10, 4) not null default 0,
  created_at timestamptz not null default now()
);

alter table public.processed_webhook_events enable row level security;
-- Zero client policies: accessible strictly by backend service_role.
