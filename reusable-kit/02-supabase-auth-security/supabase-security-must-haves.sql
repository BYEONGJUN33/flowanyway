-- ============================================================================
-- 새 Supabase 프로젝트 만들 때마다 무조건 실행할 보안 필수 템플릿
-- (FlowAnyway 레드팀 검증 3회 거치며 배운 실전 방어선 모음)
-- ============================================================================

-- 1. 유저 프로필 테이블 (본인만 읽기 허용, 잔액/권한 수정은 서버 service_role만 허용!)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  credit_balance_usd numeric(10, 4) not null default 0 check (credit_balance_usd >= 0),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- 중요: SELECT만 본인에게 열어두고 UPDATE/INSERT는 절대 열지 않는다 (잔액 셀프 조작 방지)
create policy "Users can view own profile only"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id);

-- 2. 결제 웹훅 중복 처리 방지 테이블 (외부 접근 100% 차단, 서버 service_role 전용)
create table if not exists public.processed_webhook_events (
  event_id text primary key,
  event_type text not null,
  processed_at timestamptz not null default now()
);

alter table public.processed_webhook_events enable row level security;
revoke all on public.processed_webhook_events from public, anon, authenticated;

-- 3. 서버가 공개키(anon) 대신 service_role로만 읽어야 하는 테이블 잠그기 예시
-- 주의: 웹 코드에서 service_role로 읽도록 먼저 배포한 뒤 아래 REVOKE를 실행할 것!
-- revoke select on public.your_catalog_table from anon, authenticated;

-- 4. 보안 민감 함수(RPC) 만들 때 필수: PUBLIC / anon / authenticated 실행 권한 박탈!
-- Postgres는 함수를 만들면 기본적으로 누구나 호출 가능하므로 반드시 아래 2줄을 세트로 붙인다.
-- revoke execute on function public.your_atomic_function(uuid, numeric) from public, anon, authenticated;
-- grant execute on function public.your_atomic_function(uuid, numeric) to service_role;

-- 5. 로그 테이블 90일 자동 삭제 스케줄러 (개인정보처리방침 보관기간 준수용)
-- create extension if not exists pg_cron;
-- create or replace function public.prune_old_logs()
-- returns void language plpgsql security definer set search_path = public as $$
-- begin
--   delete from public.your_logs_table where created_at < now() - interval '90 days';
-- end;
-- $$;
-- revoke execute on function public.prune_old_logs() from public, anon, authenticated;
-- select cron.schedule('prune-logs-90d', '0 3 * * *', $$select public.prune_old_logs();$$);
