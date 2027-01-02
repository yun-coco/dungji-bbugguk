-- 보관 기간, 탈퇴, 중복 방지, 로그인 계정의 개인정보를 확인한다. 데이터는 모두 가상이다.
begin;
select plan(22);

-- 준비: 학생 한 명, 게시판 하나, 공고 네 개 -----------------------------------

insert into auth.users (id, email)
values ('10000000-0000-4000-8000-000000000001', 'student@example.com');

insert into public.school (id, name, campus_name)
values ('10000000-0000-4000-8000-000000000002', '보관대학교', '서울캠퍼스');

insert into public.board (id, source_type, operator_name, name, list_url)
values (
  '10000000-0000-4000-8000-000000000003', 'official_board', '보관대학교', '공지',
  'https://retention.example.ac.kr'
);

insert into public.notice (id, type, title, region_status, deleted_at)
values
  ('20000000-0000-4000-8000-000000000001', 'regular', '1년 넘게 전에 삭제', 'not_applicable', now() - interval '1 year 1 day'),
  ('20000000-0000-4000-8000-000000000002', 'regular', '삭제한 지 1년 안 됨', 'not_applicable', now() - interval '364 days'),
  ('20000000-0000-4000-8000-000000000003', 'regular', '보이는 공고', 'not_applicable', null),
  ('20000000-0000-4000-8000-000000000004', 'regular', '삭제 요청으로 숨긴 공고', 'not_applicable', null);

insert into public.source_post (id, board_id, external_post_id, notice_id, url, blocked_at)
values
  ('30000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000003', 'old', '20000000-0000-4000-8000-000000000001', 'https://retention.example.ac.kr/old', null),
  ('30000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000003', 'old-blocked', '20000000-0000-4000-8000-000000000001', 'https://retention.example.ac.kr/old-blocked', now()),
  ('30000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000003', 'recent', '20000000-0000-4000-8000-000000000002', 'https://retention.example.ac.kr/recent', null),
  ('30000000-0000-4000-8000-000000000004', '10000000-0000-4000-8000-000000000003', 'open', '20000000-0000-4000-8000-000000000003', 'https://retention.example.ac.kr/open', null),
  ('30000000-0000-4000-8000-000000000005', '10000000-0000-4000-8000-000000000003', 'hidden', '20000000-0000-4000-8000-000000000004', 'https://retention.example.ac.kr/hidden', now());

insert into public.notice_school (notice_id, school_id, source_post_id)
values (
  '20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000002',
  '30000000-0000-4000-8000-000000000001'
);

insert into public.notice_event (id, notice_id, type)
values
  ('40000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', 'new'),
  ('40000000-0000-4000-8000-000000000003', '20000000-0000-4000-8000-000000000003', 'new');

select public.save_member(
  '10000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000002', '{}'
);
select public.save_device('10000000-0000-4000-8000-000000000001', 'phone', 'token', true);
select public.create_inquiry('10000000-0000-4000-8000-000000000001', '가상 문의');

-- 공고 공개 범위 ------------------------------------------------------------

select is(
  jsonb_array_length(public.get_notices('20000000-0000-4000-8000-000000000003')), 1,
  '보이는 공고를 준다'
);
select is(
  jsonb_array_length(public.get_notices('20000000-0000-4000-8000-000000000002')), 0,
  '삭제된 공고는 주지 않는다'
);
select is(
  jsonb_array_length(public.get_notices('20000000-0000-4000-8000-000000000004')), 0,
  '삭제 요청으로 숨긴 공고는 주지 않는다'
);
update public.source_post set blocked_at = null where external_post_id = 'hidden';
select is(
  jsonb_array_length(public.get_notices('20000000-0000-4000-8000-000000000004')), 1,
  '잘못된 삭제 요청을 되돌리면 공고가 다시 보인다'
);

-- 알림 예약의 제약 ----------------------------------------------------------

select throws_ok(
  $$
    insert into public.notification (user_id, kind, schedule_version, deadline_stage, scheduled_date)
    values ('10000000-0000-4000-8000-000000000001', 'deadline', 1, 'd7', current_date)
  $$,
  '23514', null, '공고 번호가 없는 알림은 저장할 수 없다'
);
select throws_ok(
  $$
    insert into public.notification (user_id, notice_id, kind, scheduled_date)
    values (
      '10000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000003', 'deadline',
      current_date
    )
  $$,
  '23514', null, '마감 단계가 없는 마감 알림은 저장할 수 없다'
);

insert into public.notification
  (id, user_id, notice_id, kind, notice_event_id, apply_start_date, schedule_version, deadline_stage, scheduled_date)
values
  ('50000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000003', 'new', '40000000-0000-4000-8000-000000000003', null, null, null, current_date),
  ('50000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000003', 'apply_start', null, current_date, null, null, current_date),
  ('50000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000003', 'deadline', null, null, 1, 'd7', current_date);

select throws_ok(
  format(
    $$
      insert into public.notification
        (user_id, notice_id, kind, notice_event_id, apply_start_date, schedule_version, deadline_stage, scheduled_date)
      select user_id, notice_id, kind, notice_event_id, apply_start_date, schedule_version, deadline_stage, scheduled_date
      from public.notification where id = %L
    $$,
    id
  ),
  '23505', null, kind || ' 알림은 두 번 예약할 수 없다'
)
from public.notification
where user_id = '10000000-0000-4000-8000-000000000001'
order by id;

select lives_ok(
  $$
    insert into public.notification (user_id, notice_id, kind, schedule_version, deadline_stage, scheduled_date)
    values (
      '10000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000003', 'deadline', 2,
      'd7', current_date
    )
  $$,
  '마감일이 바뀌어 일정 버전이 오르면 새 마감 알림을 예약할 수 있다'
);

-- 보관 기간 ----------------------------------------------------------------

-- 켜 둔 로컬 서버에는 수집이 시작되지 않았다는 장애가 쌓여 있을 수 있어 먼저 비운다.
delete from public.incident;
delete from public.crawl_attempt;
delete from public.daily_run;

insert into public.daily_run (run_date)
select (now() at time zone 'Asia/Seoul')::date - days from unnest(array[91, 90]) as days;
insert into public.crawl_attempt (run_date, board_id, attempt_no, status)
select run_date, '10000000-0000-4000-8000-000000000003', 0, 'success' from public.daily_run;
insert into public.board (id, source_type, operator_name, name, list_url)
values (
  '10000000-0000-4000-8000-000000000004', 'official_board', '보관대학교', '다른 공지',
  'https://retention.example.ac.kr/other'
);
insert into public.incident (id, board_id, cause, retry_count, opened_at, closed_at)
values
  ('60000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000003', '접속 오류', 2, now() - interval '200 days', now() - interval '91 days'),
  ('60000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000004', '접속 오류', 2, now() - interval '200 days', null);
insert into public.admin_email (incident_id, kind)
select id, 'failure' from public.incident;

select public.purge_expired_records();

select results_eq(
  $$ select (now() at time zone 'Asia/Seoul')::date - run_date from public.crawl_attempt $$,
  array[90], '90일을 넘긴 수집 기록만 지운다'
);
select results_eq(
  $$ select incident_id from public.admin_email $$,
  array['60000000-0000-4000-8000-000000000002'::uuid],
  '진행 중인 장애와 그 메일 기록은 오래돼도 남긴다'
);
select results_eq(
  $$ select title from public.notice where id::text like '20000000%' order by id $$,
  array['삭제한 지 1년 안 됨', '보이는 공고', '삭제 요청으로 숨긴 공고'],
  '삭제한 지 1년이 지난 공고만 지운다'
);
select is_empty(
  $$
    select id from public.notice_event where notice_id = '20000000-0000-4000-8000-000000000001'
    union all
    select notice_id from public.notice_school
    where notice_id = '20000000-0000-4000-8000-000000000001'
    union all
    select id from public.source_post where external_post_id = 'old'
  $$,
  '지운 공고에 연결된 기록도 남지 않는다'
);
select results_eq(
  $$ select external_post_id, notice_id from public.source_post where external_post_id = 'old-blocked' $$,
  $$ values ('old-blocked', null::uuid) $$,
  '막은 원문은 게시판과 글 ID를 남긴다'
);

-- 로그인 계정의 개인정보 ------------------------------------------------------
-- Google이 주는 값을 저장해 본다. 인증 서비스를 거친 저장은 tests/api에서 확인한다.

update auth.users
set raw_user_meta_data = '{"sub": "1", "email": "student@example.com", "email_verified": true, "name": "가상 이름", "full_name": "가상 이름", "picture": "https://example.com/p.png", "avatar_url": "https://example.com/p.png"}'
where id = '10000000-0000-4000-8000-000000000001';
insert into auth.identities (user_id, provider, provider_id, identity_data)
values (
  '10000000-0000-4000-8000-000000000001', 'google', '1',
  '{"sub": "1", "email": "student@example.com", "email_verified": true, "name": "가상 이름", "picture": "https://example.com/p.png"}'
);
insert into auth.audit_log_entries (id, payload, ip_address)
values (
  '70000000-0000-4000-8000-000000000001',
  '{"action": "login", "log_type": "account", "actor_username": "student@example.com", "actor_name": "가상 이름"}',
  '192.0.2.1'
);

select is(
  raw_user_meta_data, '{"sub": "1", "email": "student@example.com", "email_verified": true}'::jsonb,
  '로그인 계정에 이름과 프로필 사진이 남지 않는다'
)
from auth.users where id = '10000000-0000-4000-8000-000000000001';
select is(
  identity_data, '{"sub": "1", "email": "student@example.com", "email_verified": true}'::jsonb,
  'Google 연결 정보에도 이름과 프로필 사진이 남지 않는다'
)
from auth.identities where user_id = '10000000-0000-4000-8000-000000000001';
select is(
  payload::jsonb || jsonb_build_object('ip', ip_address),
  '{"action": "login", "log_type": "account", "ip": ""}'::jsonb,
  '인증 활동 기록에 이메일·이름·접속 주소가 남지 않는다'
)
from auth.audit_log_entries where id = '70000000-0000-4000-8000-000000000001';

-- 탈퇴 --------------------------------------------------------------------

insert into public.notification_delivery (notification_id, device_id)
select '50000000-0000-4000-8000-000000000001', id from public.device where installation_id = 'phone';
create temporary table sent_before as select * from public.notification_delivery;

delete from auth.users where id = '10000000-0000-4000-8000-000000000001';

select is_empty(
  $$
    select user_id from public.member where user_id = '10000000-0000-4000-8000-000000000001'
    union all
    select user_id from public.device where user_id = '10000000-0000-4000-8000-000000000001'
    union all
    select user_id from public.inquiry where user_id = '10000000-0000-4000-8000-000000000001'
    union all
    select user_id from public.notification where user_id = '10000000-0000-4000-8000-000000000001'
    union all
    select notification_id from public.notification_delivery
    where notification_id in (select notification_id from sent_before)
  $$,
  '탈퇴하면 가입 정보·기기·문의·알림·발송 결과가 모두 지워진다'
);
select is_empty(
  $$
    update public.notification_delivery set status = 'sent'
    where notification_id in (select notification_id from sent_before)
    returning notification_id
  $$,
  '탈퇴 뒤 늦게 온 발송 결과는 고칠 기록이 없다'
);
select throws_ok(
  $$ insert into public.notification_delivery select * from sent_before $$,
  '23503', null, '탈퇴 뒤 늦게 온 발송 결과로 기록을 다시 만들 수 없다'
);

-- 매일 정리 ----------------------------------------------------------------

select is(
  (select schedule from cron.job where jobname = 'purge-expired-records'), '0 19 * * *',
  '정리 작업이 매일 한국시간 04:00에 예약돼 있다'
);

select * from finish();
rollback;
