-- 앱이 서버를 거치지 않고는 어떤 표와 함수에도 닿지 못하는지 확인한다.
-- 표나 함수를 새로 만들 때 권한을 빠뜨리면 여기서 걸린다.
begin;
select plan(5);

select is_empty(
  $$ select tablename from pg_tables where schemaname = 'public' and not rowsecurity $$,
  '모든 표에 RLS가 켜져 있다'
);

select is_empty(
  $$ select tablename, policyname from pg_policies where schemaname = 'public' $$,
  '허용 정책이 하나도 없다'
);

select is_empty(
  $$
    select role.name, class.relname, privilege.name
    from unnest(array['anon', 'authenticated']) as role (name)
    cross join pg_class as class
    cross join unnest(
      array['select', 'insert', 'update', 'delete', 'truncate', 'references', 'trigger']
    ) as privilege (name)
    where class.relnamespace = 'public'::regnamespace
      and class.relkind in ('r', 'v', 'm', 'p')
      and has_table_privilege(role.name, class.oid, privilege.name)
  $$,
  '앱이 쓰는 역할에는 표 권한이 없다'
);

select is_empty(
  $$
    select role.name, proc.proname
    from unnest(array['anon', 'authenticated']) as role (name)
    cross join pg_proc as proc
    where proc.pronamespace = 'public'::regnamespace
      and has_function_privilege(role.name, proc.oid, 'execute')
  $$,
  '앱이 쓰는 역할은 함수를 직접 부를 수 없다'
);

select is_empty(
  $$
    select class.relname, privilege.name
    from pg_class as class
    cross join unnest(array['select', 'insert', 'update', 'delete']) as privilege (name)
    where class.relnamespace = 'public'::regnamespace
      and class.relkind = 'r'
      and not has_table_privilege('service_role', class.oid, privilege.name)
  $$,
  '서버는 모든 표를 쓸 수 있다'
);

select * from finish();
rollback;
