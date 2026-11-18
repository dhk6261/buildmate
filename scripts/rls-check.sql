-- projects 테이블 RLS 검사 (P4-C3)
-- Supabase 대시보드 > SQL Editor에 전체를 붙여 넣고 한 번에 실행한다.
-- 임시 사용자 A·B를 만들어 검사한 뒤 마지막에 모두 지운다. 실제 데이터는 건드리지 않는다.
-- 결과 표의 모든 행에서 pass가 true여야 한다.

create temp table rls_results (step int, check_name text, expected text, actual text, pass boolean);
grant all on rls_results to authenticated, anon;

-- 1) 임시 사용자 두 명 (postgres 권한으로 생성)
insert into auth.users (id, aud, role, email)
values
  ('00000000-0000-4000-8000-00000000000a', 'authenticated', 'authenticated', 'rls-check-a@example.invalid'),
  ('00000000-0000-4000-8000-00000000000b', 'authenticated', 'authenticated', 'rls-check-b@example.invalid');

-- 2) A로 로그인한 상태: 본인 프로젝트 저장
set role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-00000000000a","role":"authenticated"}', false);

insert into public.projects (id, user_id, business_name, input, design, schema_version)
values ('00000000-0000-4000-8000-0000000000a1', '00000000-0000-4000-8000-00000000000a', 'RLS 검사용', '{}', '{}', '1.0.0');

insert into rls_results
select 1, 'A가 본인 프로젝트 조회', '1', count(*)::text, count(*) = 1 from public.projects
where id = '00000000-0000-4000-8000-0000000000a1';

-- 3) B로 로그인한 상태: A의 프로젝트 조회·삭제·사칭 저장 시도
select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-00000000000b","role":"authenticated"}', false);

insert into rls_results
select 2, 'B가 A의 프로젝트 조회', '0', count(*)::text, count(*) = 0 from public.projects
where id = '00000000-0000-4000-8000-0000000000a1';

insert into rls_results
select 3, 'B가 전체 목록 조회 (A 행 포함 여부)', '0', count(*)::text, count(*) = 0 from public.projects
where user_id = '00000000-0000-4000-8000-00000000000a';

with deleted as (
  delete from public.projects where id = '00000000-0000-4000-8000-0000000000a1' returning id
)
insert into rls_results select 4, 'B가 A의 프로젝트 삭제', '0행 삭제', count(*) || '행 삭제', count(*) = 0 from deleted;

do $$
begin
  insert into public.projects (user_id, business_name, input, design, schema_version)
  values ('00000000-0000-4000-8000-00000000000a', 'B가 A 이름으로 저장', '{}', '{}', '1.0.0');
  insert into rls_results values (5, 'B가 user_id를 A로 넣어 저장', '거부', '저장됨', false);
exception when insufficient_privilege then
  insert into rls_results values (5, 'B가 user_id를 A로 넣어 저장', '거부', '거부 (' || sqlerrm || ')', true);
end $$;

-- 4) 로그인하지 않은 상태(anon)
reset role;
select set_config('request.jwt.claims', '', false);
set role anon;
do $$
begin
  perform count(*) from public.projects;
  insert into rls_results values (6, '비로그인(anon) 조회', '거부', '조회됨', false);
exception when insufficient_privilege then
  insert into rls_results values (6, '비로그인(anon) 조회', '거부', '거부', true);
end $$;

-- 5) A의 프로젝트가 그대로 남아 있는지 (B의 삭제가 실제로 막혔는지)
reset role;
insert into rls_results
select 7, 'B의 삭제 시도 후 A 프로젝트 존재', '1', count(*)::text, count(*) = 1 from public.projects
where id = '00000000-0000-4000-8000-0000000000a1';

-- 6) 정리: 임시 사용자 삭제 (프로젝트는 on delete cascade로 함께 삭제)
delete from auth.users where id in ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-00000000000b');

select step, check_name, expected, actual, pass from rls_results order by step;
