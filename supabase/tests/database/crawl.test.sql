-- 수집 회차, 장애, 공고 저장을 확인한다. 데이터는 모두 가상이다.
-- 사례는 docs/app/MVP/9. TEST_PLAN.md의 "원문 분석과 확인", "같은 모집 합치기",
-- "원문 삭제 요청", "수집 장애와 복구"에서 뽑았다.
begin;
select no_plan();

-- 준비: 이 시험의 게시판 세 개만 운영 대상으로 둔다 ------------------------------

update public.board set is_active = false;
delete from public.admin_email;
delete from public.incident;
delete from public.crawl_attempt;
delete from public.daily_run;

insert into public.school (id, name, campus_name)
values ('a0000000-0000-4000-8000-000000000001', '수집대학교', '서울캠퍼스');
insert into public.facility (id, type, school_id, name, operator_name)
values
  ('b0000000-0000-4000-8000-000000000001', 'dormitory', 'a0000000-0000-4000-8000-000000000001', '수집대 기숙사', '수집대학교'),
  ('b0000000-0000-4000-8000-000000000002', 'local_hall', null, '수집학사', '수집장학회');
insert into public.board (id, source_type, operator_name, name, list_url, last_success_at)
values
  ('c0000000-0000-4000-8000-00000000000a', 'official_board', 'A', '공지', 'https://a.example.ac.kr', '2027-01-01 00:00+09'),
  ('c0000000-0000-4000-8000-00000000000b', 'official_board', 'B', '공지', 'https://b.example.ac.kr', null),
  ('c0000000-0000-4000-8000-00000000000c', 'official_board', 'C', '공지', 'https://c.example.ac.kr', null);
insert into public.board_facility (board_id, facility_id)
select board.id, facility.id
from public.board, public.facility
where board.id::text like 'c0000000%' and facility.id::text like 'b0000000%';

create function pg_temp.board(letter text) returns uuid language sql as $$
  select ('c0000000-0000-4000-8000-00000000000' || letter)::uuid
$$;

/** 게시판 하나를 읽고 결과를 남긴다. */
create function pg_temp.crawl(letter text, status text, error_type text default null)
returns void language sql as $$
  select public.start_attempt(pg_temp.board(letter));
  select public.finish_attempt(pg_temp.board(letter), status, error_type, null);
$$;

/** 지금 회차와 남은 게시판을 "회차:게시판들" 글자로 준다. */
create function pg_temp.describe_run(run jsonb) returns text language sql as $$
  select (run ->> 'round') || ':' || coalesce(
    (select string_agg(item ->> 'operatorName', '' order by item ->> 'operatorName')
     from jsonb_array_elements(run -> 'boards') as item), ''
  ) || case when (run ->> 'finished')::boolean then ':끝' else '' end
$$;

/** 장애 메일과 복구 메일을 "게시판 종류" 글자로 준다. */
create function pg_temp.emails() returns text language sql as $$
  select coalesce(string_agg(operator_name || ' ' || kind, ', ' order by operator_name, kind), '')
  from public.admin_email
  join public.incident on incident.id = incident_id
  join public.board on board.id = board_id
$$;

/** 날이 바뀐 것처럼 오늘 기록을 하루 앞으로 옮긴다. */
create function pg_temp.next_day() returns void language sql as $$
  insert into public.daily_run (run_date, final_checked_at, last_signal_at)
  select run_date - 1, final_checked_at, last_signal_at - interval '1 day'
  from public.daily_run where run_date = public.korean_today();
  update public.crawl_attempt set run_date = run_date - 1 where run_date = public.korean_today();
  delete from public.daily_run where run_date = public.korean_today();
$$;

/** 장애 기록을 비우고 새 사례를 시작한다. */
create function pg_temp.reset() returns void language sql as $$
  delete from public.admin_email;
  delete from public.incident;
  delete from public.crawl_attempt;
  delete from public.daily_run;
$$;

-- 수집 회차와 재시도 --------------------------------------------------------

select throws_ok(
  $$ select public.start_attempt(pg_temp.board('a')) $$, 'P0001', 'run_not_started',
  '오늘 수집을 시작하기 전에는 게시판을 읽을 수 없다'
);

select is(pg_temp.describe_run(public.start_run()), '0:ABC', '1차에는 운영 대상 게시판을 모두 읽는다');
select pg_temp.crawl('a', 'failed', 'connection');
select pg_temp.crawl('b', 'failed', 'timeout');
select is(pg_temp.describe_run(public.start_run()), '0:C', '중간에 다시 시작하면 남은 게시판부터 이어간다');
select public.start_attempt(pg_temp.board('c'));
select throws_ok(
  $$ select public.finish_round(0) $$, 'P0001', 'boards_running',
  '읽는 중인 게시판이 있으면 회차를 끝내지 않는다'
);
delete from public.crawl_attempt where board_id = pg_temp.board('c');

select is(
  pg_temp.describe_run(public.finish_round(0)), '1:ABC',
  '접속 오류, 시간 초과, 기록 누락은 다시 시도한다'
);
select results_eq(
  $$ select status, error_type from public.crawl_attempt where board_id = pg_temp.board('c') $$,
  $$ values ('missing', 'not_run') $$,
  '기록이 없는 게시판은 누락으로 남긴다'
);
select is(pg_temp.describe_run(public.finish_round(0)), '1:ABC', '같은 회차를 두 번 끝내도 그대로다');
select throws_ok(
  $$ select public.finish_round(2) $$, 'P0001', 'wrong_round', '회차를 건너뛸 수 없다'
);

select pg_temp.crawl('a', 'failed', 'connection');
select is(pg_temp.describe_run(public.start_run()), '1:BC', 'A가 먼저 실패해도 B와 C를 기다린다');
select pg_temp.crawl('b', 'success');
select pg_temp.crawl('c', 'success');
select is(pg_temp.describe_run(public.finish_round(1)), '2:A', '아직 실패한 게시판만 한 번 더 시도한다');
select throws_ok(
  $$ select public.start_attempt(pg_temp.board('b')) $$, 'P0001', 'board_not_in_round',
  '성공한 게시판은 건너뛴다'
);
select pg_temp.crawl('a', 'success');
select is(pg_temp.describe_run(public.finish_round(2)), '2::끝', '두 번째 재시도 뒤 최종 점검을 마친다');
select is(pg_temp.emails(), '', '재시도에서 성공하면 장애 메일도 복구 메일도 없다');
select throws_ok(
  $$ select public.start_attempt(pg_temp.board('a')) $$, 'P0001', 'run_finished',
  '최종 점검 뒤에는 더 수집하지 않는다'
);

-- 장애와 복구 --------------------------------------------------------------

select pg_temp.reset();
update public.board set last_success_at = '2027-01-01 00:00+09' where id = pg_temp.board('a');
select public.start_run();
select pg_temp.crawl('a', 'failed', 'login_expired');
select results_eq(
  $$ select cause, retry_count from public.incident where board_id = pg_temp.board('a') $$,
  $$ values ('로그인 만료', 0) $$,
  '로그인이 만료되면 최종 점검을 기다리지 않고 장애를 기록한다'
);
select is(pg_temp.emails(), 'A failure', '장애 메일을 바로 예약한다');
select pg_temp.crawl('b', 'failed', 'structure_changed');
select is(pg_temp.describe_run(public.finish_round(0)), '1:C', '로그인 만료와 구조 변경은 다시 시도하지 않는다');
select public.finish_round(1);
select is(pg_temp.describe_run(public.finish_round(2)), '2::끝', '기록이 계속 없어도 두 번만 다시 시도한다');
select is(
  pg_temp.emails(), 'A failure, B failure, C failure',
  '최종 점검에서 C의 장애 메일을 한 번 예약하고 A와 B는 다시 예약하지 않는다'
);
select results_eq(
  $$ select cause, retry_count from public.incident where board_id = pg_temp.board('c') $$,
  $$ values ('실행 기록 없음', 2) $$, 'C의 원인과 재시도 횟수를 남긴다'
);
select is(
  (select last_success_at from public.board where id = pg_temp.board('a')),
  '2027-01-01 00:00+09'::timestamptz, '실패해도 마지막 성공 시각을 유지한다'
);

select pg_temp.next_day();
create temporary table old_incident as select id from public.incident;
select public.start_run();
select pg_temp.crawl('a', 'success');
select pg_temp.crawl('b', 'failed', 'structure_changed');
select is(
  pg_temp.emails(), 'A failure, A recovery, B failure, C failure',
  '다음 날 성공하면 복구 메일을 한 번 예약하고, 또 실패하면 장애 메일을 다시 예약하지 않는다'
);
select set_eq(
  'select id from public.incident', 'select id from old_incident', '이어지는 장애는 같은 장애 ID를 쓴다'
);

-- 미시작과 중단 -------------------------------------------------------------

create function pg_temp.at_korean(clock time) returns timestamptz language sql as $$
  select (public.korean_today() + clock) at time zone 'Asia/Seoul'
$$;

select pg_temp.reset();
select public.detect_stalled_run(pg_temp.at_korean('09:29'));
select is(pg_temp.emails(), '', '09:30 전에는 시작을 기다린다');
select public.detect_stalled_run(pg_temp.at_korean('09:30'));
select public.detect_stalled_run(pg_temp.at_korean('09:40'));
select is(
  pg_temp.emails(), 'A failure, B failure, C failure',
  '수집이 시작되지 않으면 게시판마다 장애 메일을 한 번만 예약한다'
);

select pg_temp.reset();
select public.start_run();
select pg_temp.crawl('a', 'success');
update public.daily_run set last_signal_at = pg_temp.at_korean('10:00');
select public.detect_stalled_run(pg_temp.at_korean('10:30'));
select is(pg_temp.emails(), '', '신호가 이어지면 늦어져도 중단으로 보지 않는다');
select public.detect_stalled_run(pg_temp.at_korean('10:31'));
select is(pg_temp.emails(), 'B failure, C failure', '신호가 끊기면 아직 성공하지 못한 게시판만 알린다');
select is(
  (select final_checked_at from public.daily_run), null,
  '장애를 감지해도 최종 점검으로 보지 않아 일괄 발송이 시작되지 않는다'
);
select public.start_run();
select pg_temp.crawl('b', 'success');
select is(
  pg_temp.emails(), 'B failure, B recovery, C failure', '늦게 이어간 수집이 성공하면 복구 메일을 예약한다'
);

-- 공고 저장 ----------------------------------------------------------------

/** 읽은 글을 저장하고 결과를 준다. p_values에는 기본값과 다른 것만 적는다. */
create function pg_temp.save(
  letter text, post_id text, p_values jsonb default '{}', reasons text[] default '{}', updates text default null
) returns text language sql as $$
  select public.save_post(
    pg_temp.board(letter),
    jsonb_build_object(
      'externalPostId', post_id,
      'url', 'https://' || letter || '.example.ac.kr/' || post_id,
      'postedDate', null,
      'updatesPostId', updates,
      'evidence', '{"regions": "전남에 사는 학생"}'::jsonb,
      'values', '{
        "type": "regular", "title": "정기모집", "applyStartDate": "2027-01-04", "applyStartTime": null,
        "deadlineDate": "2027-01-10", "deadlineTime": null, "costText": null,
        "enrollmentStatuses": ["신입생"], "facilityIds": ["b0000000-0000-4000-8000-000000000002"],
        "schoolIds": [], "regionCodes": ["1200000000"], "cancelled": false
      }'::jsonb || p_values
    ),
    reasons
  ) ->> 'result'
$$;

/** 글이 연결된 공고 */
create function pg_temp.notice_of(letter text, post_id text) returns uuid language sql as $$
  select notice_id from public.source_post
  where board_id = pg_temp.board(letter) and external_post_id = post_id
$$;

/** 글이 연결된 공고의 변경 기록 */
create function pg_temp.events(letter text, post_id text) returns text language sql as $$
  select string_agg(type, ',' order by ctid) from public.notice_event
  where notice_id = pg_temp.notice_of(letter, post_id)
$$;

/** 글이 연결된 공고의 마감일과 일정 버전 */
create function pg_temp.schedule(letter text, post_id text) returns text language sql as $$
  select deadline_date || ' v' || schedule_version from public.notice
  where id = pg_temp.notice_of(letter, post_id)
$$;

select pg_temp.reset();
select public.start_run();
select throws_ok(
  $$ select pg_temp.save('a', '1') $$, 'P0001', 'board_not_started', '읽기 시작한 게시판에만 저장한다'
);
select public.start_attempt(pg_temp.board('a'));
select public.start_attempt(pg_temp.board('b'));

select is(pg_temp.save('a', '1'), 'published', '검사를 통과한 새 글은 바로 게시한다');
select is(pg_temp.events('a', '1'), 'new', '신규 이벤트를 한 번 남긴다');
select results_eq(
  $$ select region_code, evidence_text from public.notice_region where notice_id = pg_temp.notice_of('a', '1') $$,
  $$ values ('1200000000', '전남에 사는 학생') $$, '모집 지역에 근거 문장을 남긴다'
);

-- 다시 수집
update public.source_post set last_checked_at = '2027-01-01' where external_post_id = '1';
select is(pg_temp.save('a', '1'), 'unchanged', '바뀐 것이 없으면 그대로 둔다');
select ok(
  (select last_checked_at > '2027-01-01' from public.source_post
   where board_id = pg_temp.board('a') and external_post_id = '1'),
  '마지막 확인 시각은 바꾼다'
);
select is(pg_temp.save('a', '1', '{"deadlineDate": "2027-01-12"}'), 'changed', '늦춰진 마감일을 반영한다');
select is(pg_temp.save('a', '1', '{"deadlineDate": "2027-01-12"}'), 'unchanged', '같은 연장을 또 발견해도 그대로다');
select is(pg_temp.events('a', '1'), 'new,extended', '연장은 한 번만 기록한다');
select is(pg_temp.schedule('a', '1'), '2027-01-12 v2', '연장하면 일정 버전이 하나 오른다');
select results_eq(
  $$ select before_value, after_value from public.notice_event where type = 'extended' $$,
  $$ values ('{"deadlineDate": "2027-01-10"}'::jsonb, '{"deadlineDate": "2027-01-12"}'::jsonb) $$,
  '바뀐 값만 전후로 남긴다'
);
select pg_temp.save('a', '1', '{"deadlineDate": "2027-01-11"}');
select is(pg_temp.schedule('a', '1'), '2027-01-11 v3', '단축해도 일정 버전이 하나 오른다');
select pg_temp.save('a', '1', '{"deadlineDate": "2027-01-11", "costText": "월 20만 원"}');
select is(pg_temp.schedule('a', '1'), '2027-01-11 v3', '비용만 바뀌면 일정 버전은 그대로다');
select is(pg_temp.events('a', '1'), 'new,extended,shortened,corrected', '단축과 정정을 기록한다');

-- 확인 대기
select is(
  pg_temp.save('a', '1', '{"deadlineDate": "2027-01-20", "costText": "월 20만 원"}', '{uncertain}'), 'needs_review',
  '확신하지 못한 마감일은 운영자 확인을 기다린다'
);
select is(pg_temp.schedule('a', '1'), '2027-01-11 v3', '확인 대기 중에는 기존 마감일을 유지한다');
select is(pg_temp.events('a', '1'), 'new,extended,shortened,corrected', '확인 대기 중에는 이벤트를 남기지 않는다');
select is(
  public.approve_post((select id from public.source_post where board_id = pg_temp.board('a') and external_post_id = '1')),
  'changed', '운영자가 확인하면 반영한다'
);
select is(pg_temp.schedule('a', '1'), '2027-01-20 v4', '확인한 마감일로 바뀐다');
select is(
  pg_temp.save('a', '1', '{"deadlineDate": "2027-01-20", "costText": "월 20만 원"}', '{uncertain}'), 'unchanged',
  '이미 확인한 값은 다시 확인을 요청하지 않는다'
);
select is(
  pg_temp.save('a', '1', '{"deadlineDate": null, "costText": "월 20만 원"}'), 'needs_review',
  '확인했던 마감일이 사라지면 지우지 않고 확인을 기다린다'
);
select is(pg_temp.save('a', '2', '{"title": "보류"}', '{uncertain}'), 'needs_review', '새 글도 걸리면 보류한다');
select is(pg_temp.notice_of('a', '2'), null, '보류한 새 글은 공고를 만들지 않는다');

-- 연장·취소 안내가 다른 글로 올라온 경우
select pg_temp.save('a', '10', '{"title": "추가모집", "type": "additional"}');
select is(
  pg_temp.save('a', '11', '{"title": "연장 안내", "deadlineDate": "2027-01-15", "applyStartDate": null, "enrollmentStatuses": null, "regionCodes": null}', '{}', '10'),
  'changed', '연장 안내 글은 처음 모집 공고를 고친다'
);
select is(pg_temp.notice_of('a', '11'), pg_temp.notice_of('a', '10'), '두 글이 한 공고에 연결된다');
select is(pg_temp.schedule('a', '10'), '2027-01-15 v2', '연장한 마감일을 반영한다');
select is(
  (select title || ' ' || enrollment_statuses[1] from public.notice where id = pg_temp.notice_of('a', '10')),
  '추가모집 신입생', '안내 글에 없는 값은 그대로 둔다'
);
select is(pg_temp.save('a', '10', '{"title": "추가모집", "type": "additional"}'), 'unchanged', '그대로인 처음 글을 다시 읽는다');
select is(pg_temp.schedule('a', '10'), '2027-01-15 v2', '처음 글의 옛 마감일이 연장을 되돌리지 않는다');
select pg_temp.save('a', '12', '{"title": "취소 안내", "cancelled": true, "deadlineDate": null, "applyStartDate": null, "enrollmentStatuses": null, "regionCodes": null}', '{}', '10');
select is(pg_temp.events('a', '10'), 'new,extended,cancelled', '취소를 한 번 기록한다');
select isnt(
  (select cancelled_at from public.notice where id = pg_temp.notice_of('a', '10')), null, '취소 시각을 남긴다'
);

-- 같은 모집 합치기
select pg_temp.save('a', '20', '{"deadlineDate": "2027-02-01"}');
select is(pg_temp.save('b', '20', '{"title": "다른 제목", "deadlineDate": "2027-02-01"}'), 'merged', '같은 모집이면 합친다');
select is(pg_temp.notice_of('b', '20'), pg_temp.notice_of('a', '20'), '공고 하나에 원문 둘이 연결된다');
select is(pg_temp.events('a', '20'), 'new', '신규 이벤트는 하나다');
select is(
  pg_temp.save('b', '21', '{"deadlineDate": "2027-02-01", "enrollmentStatuses": ["재학생"]}'), 'published',
  '재적상태가 다르면 합치지 않는다'
);
select is(
  pg_temp.save('b', '22', '{"deadlineDate": "2027-02-01", "type": "rolling"}'), 'published', '모집 종류가 다르면 합치지 않는다'
);
select is(
  pg_temp.save('b', unknown.no, '{"deadlineDate": "2027-02-01"}'::jsonb || unknown.fields), 'published',
  '한쪽의 값을 모르면 합치지 않는다: ' || unknown.fields::text
)
from (
  values
    ('23', '{"enrollmentStatuses": null}'::jsonb),
    ('24', '{"deadlineDate": null}'),
    ('25', '{"applyStartDate": null}'),
    ('26', '{"regionCodes": null}')
) as unknown (no, fields);
select is(
  pg_temp.save('a', again.no, '{"deadlineDate": "2027-02-01"}'::jsonb || again.fields), 'published',
  '양쪽 모두 모르는 값이 같아도 합치지 않는다: ' || again.fields::text
)
from (
  values
    ('33', '{"enrollmentStatuses": null}'::jsonb),
    ('34', '{"deadlineDate": null}'),
    ('36', '{"regionCodes": null}')
) as again (no, fields);

-- 모집 대상
select is(
  pg_temp.save('a', '40', '{"facilityIds": ["b0000000-0000-4000-8000-000000000001"], "regionCodes": null}'),
  'needs_review', '기숙사의 모집 대학교를 모르면 확인을 기다린다'
);
select throws_ok(
  $$ select pg_temp.save('a', '41', '{"facilityIds": ["00000000-0000-4000-8000-000000000201"]}') $$,
  'P0001', 'unknown_facility', '게시판이 안내하지 않는 시설은 거절한다'
);
select throws_ok(
  $$ select pg_temp.save('a', '42', '{"regionCodes": ["9999999999"]}') $$,
  'P0001', 'unknown_region', '없는 지역은 거절한다'
);
select throws_ok(
  $$ select pg_temp.save('a', '43', '{"facilityIds": ["b0000000-0000-4000-8000-000000000001"]}') $$,
  'P0001', 'audience_mismatch', '기숙사에 모집 지역을 적으면 거절한다'
);

-- 원문 삭제 요청
update public.source_post set blocked_at = now() where board_id = pg_temp.board('a') and external_post_id = '20';
select is(
  pg_temp.save('a', '20', '{"deadlineDate": "2027-02-09"}'), 'blocked', '막은 원문은 다시 게시하지 않는다'
);
select is(pg_temp.events('a', '20'), 'new', '막은 원문은 변경도 기록하지 않는다');
select is(pg_temp.schedule('a', '20'), '2027-02-01 v1', '막은 공고의 값은 그대로다');
update public.source_post set blocked_at = null where board_id = pg_temp.board('a') and external_post_id = '20';
select is(
  pg_temp.save('a', '20', '{"deadlineDate": "2027-02-01"}'), 'unchanged',
  '되살린 공고는 신규로 다시 기록하지 않는다'
);
update public.notice set deleted_at = now() where id = pg_temp.notice_of('a', '20');
select is(pg_temp.save('a', '20', '{"deadlineDate": "2027-02-09"}'), 'deleted', '삭제한 공고를 되살리지 않는다');

select * from finish();
rollback;
