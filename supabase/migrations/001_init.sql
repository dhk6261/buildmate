-- 빌드메이트: 저장된 설계(프로젝트) 테이블
-- 적용: Supabase 대시보드 > SQL Editor에 붙여 넣고 실행 (또는 supabase db push)

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  business_name text not null,
  input jsonb not null,
  "references" jsonb not null default '[]'::jsonb, -- references는 SQL 예약어라 따옴표로 감싼다
  design jsonb not null,
  schema_version text not null,
  attempts int not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists projects_user_id_created_at_idx
  on public.projects (user_id, created_at desc);

-- RLS: 로그인한 사용자는 본인 행만 조회·추가·삭제할 수 있다. 수정 정책은 두지 않는다.
alter table public.projects enable row level security;

drop policy if exists "projects_select_own" on public.projects;
create policy "projects_select_own" on public.projects
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "projects_insert_own" on public.projects;
create policy "projects_insert_own" on public.projects
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "projects_delete_own" on public.projects;
create policy "projects_delete_own" on public.projects
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- 익명(anon) 역할은 이 테이블에 접근하지 않는다.
revoke all on public.projects from anon;
grant select, insert, delete on public.projects to authenticated;
