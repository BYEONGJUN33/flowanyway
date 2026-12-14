-- Optional Migration 002: Add search_aliases, Opus/Fable audit badge, and clean_after_code columns
-- Run in Supabase SQL Editor to store search_aliases and Opus audit metadata natively in Postgres

alter table public.solutions_public
  add column if not exists search_aliases text[] not null default '{}',
  add column if not exists verification jsonb;

alter table public.solutions_payload
  add column if not exists clean_after_code text,
  add column if not exists code_language text;

-- Atomic credit deduction + purchase recording RPC (prevents double-spend race conditions)
create or replace function public.unlock_solution_atomic(
  p_buyer_id uuid,
  p_solution_id uuid
)
returns table (
  ok boolean,
  error_code text,
  charged_usd numeric,
  remaining_balance_usd numeric,
  free_trial_used boolean
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_price numeric(6,2);
  v_balance numeric(10,4);
  v_existing_id uuid;
begin
  -- Check if already unlocked previously (free re-read)
  select sp.id into v_existing_id
  from public.solution_purchases sp
  where sp.buyer_id = p_buyer_id and sp.solution_id = p_solution_id;

  if v_existing_id is not null then
    select pr.credit_balance_usd into v_balance from public.profiles pr where pr.id = p_buyer_id;
    return query select true, null::text, 0.00::numeric, coalesce(v_balance, 0), false;
    return;
  end if;

  select s.price_usd into v_price
  from public.solutions_public s
  where s.id = p_solution_id and s.status in ('active', 'challenger');

  if v_price is null then
    return query select false, 'NOT_FOUND', 0.00::numeric, 0.00::numeric, false;
    return;
  end if;

  -- Atomic debit with row lock preventing negative balance
  update public.profiles
  set credit_balance_usd = credit_balance_usd - v_price
  where id = p_buyer_id and credit_balance_usd >= v_price
  returning credit_balance_usd into v_balance;

  if not found then
    select pr.credit_balance_usd into v_balance from public.profiles pr where pr.id = p_buyer_id;
    return query select false, 'PAYMENT_REQUIRED_402', v_price, coalesce(v_balance, 0), false;
    return;
  end if;

  insert into public.solution_purchases (buyer_id, solution_id, amount_paid_usd, platform_fee_usd, seller_payout_usd, outcome)
  values (p_buyer_id, p_solution_id, v_price, v_price, 0, 'pending');

  update public.solutions_public
  set last_purchased_at = now()
  where id = p_solution_id;

  return query select true, null::text, v_price, v_balance, false;
end;
$$;
