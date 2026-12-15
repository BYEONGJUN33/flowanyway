-- Migration 007: Beta Decision Metrics RPC (strictly service_role only)
-- Tracks signups, search hit rate, repeat unlock rate, and worked:true accuracy.

create or replace function public.get_beta_metrics(p_days integer default 28)
returns table (
  window_days integer,
  total_signups bigint,
  total_searches bigint,
  matched_searches bigint,
  search_hit_rate_pct numeric,
  total_unlocks bigint,
  users_with_unlocks bigint,
  users_with_2plus_unlocks bigint,
  repeat_unlock_rate_pct numeric,
  worked_count bigint,
  failed_count bigint,
  pending_count bigint,
  worked_rate_pct numeric
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_since timestamptz := now() - make_interval(days => greatest(1, p_days));
  v_signups bigint;
  v_searches bigint;
  v_hits bigint;
  v_unlocks bigint;
  v_u1 bigint;
  v_u2 bigint;
  v_worked bigint;
  v_failed bigint;
  v_pending bigint;
begin
  select count(*) into v_signups from public.profiles;

  select
    count(*),
    count(*) filter (where is_miss = false)
  into v_searches, v_hits
  from public.search_logs
  where created_at >= v_since;

  select
    count(*),
    count(*) filter (where outcome = 'worked'),
    count(*) filter (where outcome = 'failed_refunded'),
    count(*) filter (where outcome = 'pending')
  into v_unlocks, v_worked, v_failed, v_pending
  from public.solution_purchases
  where created_at >= v_since;

  select
    count(*),
    count(*) filter (where cnt >= 2)
  into v_u1, v_u2
  from (
    select buyer_id, count(*) as cnt
    from public.solution_purchases
    where created_at >= v_since
    group by buyer_id
  ) per_user;

  return query select
    greatest(1, p_days),
    coalesce(v_signups, 0),
    coalesce(v_searches, 0),
    coalesce(v_hits, 0),
    case when coalesce(v_searches, 0) = 0 then 0 else round((v_hits::numeric / v_searches::numeric) * 100, 2) end,
    coalesce(v_unlocks, 0),
    coalesce(v_u1, 0),
    coalesce(v_u2, 0),
    case when coalesce(v_u1, 0) = 0 then 0 else round((v_u2::numeric / v_u1::numeric) * 100, 2) end,
    coalesce(v_worked, 0),
    coalesce(v_failed, 0),
    coalesce(v_pending, 0),
    case when coalesce(v_worked + v_failed, 0) = 0 then 0 else round((v_worked::numeric / (v_worked + v_failed)::numeric) * 100, 2) end;
end;
$$;

revoke all on function public.get_beta_metrics(integer) from public, anon, authenticated;
grant execute on function public.get_beta_metrics(integer) to service_role;
