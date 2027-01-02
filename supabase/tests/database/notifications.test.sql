-- 알림 대상, 예약과 취소, 겹침, 중복 방지, 재시도, 점검과 관리자 메일을 확인한다. 데이터는 모두 가상이다.
-- 사례는 docs/app/MVP/9. TEST_PLAN.md의 "알림 정책", "경보", "수집 장애와 복구"에서 뽑았다.
begin;
select no_plan();

-- 준비 --------------------------------------------------------------------

delete from public.admin_email;
delete from public.incident;
delete from public.crawl_attempt;
delete from public.daily_run;

-- 시험하는 날짜와 시각을 정할 수 있게 시계를 바꾼다. 마지막에 모두 되돌린다.
create or replace function public.korean_now() returns timestamp language sql stable as $$
  select current_setting('test.now')::timestamp
$$;
create or replace function public.korean_today() returns date language sql stable as $$
  select public.korean_now()::date
$$;
create function pg_temp.at(clock text) returns void language sql as $$
  select set_config('test.now', '2026-' || clock, true)
$$;
select pg_temp.at('12-01 09:00');

insert into public.school (id, name, campus_name)
values
  ('a0000000-0000-4000-8000-000000000001', '알림대학교', '서울캠퍼스'),
  ('a0000000-0000-4000-8000-000000000002', '다른대학교', '서울캠퍼스');
insert into public.facility (id, type, school_id, name, operator_name)
values
  ('b0000000-0000-4000-8000-000000000001', 'dormitory', 'a0000000-0000-4000-8000-000000000001', '알림대 기숙사', '알림대학교'),
  ('b0000000-0000-4000-8000-000000000002', 'local_hall', null, '알림학사', '알림장학회');
insert into public.board (id, source_type, operator_name, name, list_url)
values ('c0000000-0000-4000-8000-000000000001', 'official_board', '알림기관', '공지', 'https://notify.example.ac.kr');

create function pg_temp.region(region_name text) returns text language sql as $$
  select code from public.region where name = region_name
$$;

create function pg_temp.user_id(student text) returns uuid language sql as $$
  select id from auth.users where email = student || '@example.com'
$$;

/** 저장한 조건을 바꾼다. 학교는 1이 알림대, 2가 다른대다. */
create function pg_temp.choose(student text, school integer, regions text[] default '{}') returns void language sql as $$
  select public.save_member(
    pg_temp.user_id(student), ('a0000000-0000-4000-8000-00000000000' || school)::uuid,
    array(select pg_temp.region(name) from unnest(regions) as name)
  )
$$;

/** 학생을 가입시키고 알림을 허용한 기기를 등록한다. */
create function pg_temp.join_app(student text, school integer, regions text[] default '{}', devices text[] default '{폰}')
returns void language plpgsql as $$
begin
  insert into auth.users (id, email) values (gen_random_uuid(), student || '@example.com');
  perform pg_temp.choose(student, school, regions);
  perform public.save_device(pg_temp.user_id(student), name, student || name, true) from unnest(devices) as name;
end
$$;

create function pg_temp.notice_id(post text) returns uuid language sql as $$
  select notice_id from public.source_post where external_post_id = 'n-' || post
$$;

/** 글을 게시하거나 고친다. p_values에는 지난 값과 다른 것만 적는다. 처음 값은 20일에 마감하는 기숙사 공고다. */
create function pg_temp.post(post text, p_values jsonb default '{}') returns text language plpgsql as $$
declare
  next_values jsonb := coalesce(
    (select analysis -> 'values' from public.source_post where external_post_id = 'n-' || post),
    '{
      "type": "regular", "title": "정기모집", "applyStartDate": null, "applyStartTime": null,
      "deadlineDate": "2026-12-20", "deadlineTime": "18:00", "costText": null, "enrollmentStatuses": null,
      "facilityIds": ["b0000000-0000-4000-8000-000000000001"],
      "schoolIds": ["a0000000-0000-4000-8000-000000000001"], "regionCodes": null, "cancelled": false
    }'
  ) || p_values;
  target uuid;
begin
  insert into public.source_post (board_id, external_post_id, url, analysis)
  values ('c0000000-0000-4000-8000-000000000001', 'n-' || post, 'https://notify.example.ac.kr/' || post, '{}')
  on conflict (board_id, external_post_id) do update set last_checked_at = now()
  returning id into target;
  update public.source_post
  set analysis = analysis || jsonb_build_object('read', next_values, 'values', next_values)
  where id = target;
  return public.publish_post(target, 'passed');
end
$$;

/** 지역학사 공고의 값. 지역을 안 적으면 모집 지역 미확인이다. */
create function pg_temp.hall(regions text[]) returns jsonb language sql as $$
  select jsonb_build_object(
    'facilityIds', '["b0000000-0000-4000-8000-000000000002"]'::jsonb, 'schoolIds', '[]'::jsonb,
    'regionCodes', (select jsonb_agg(pg_temp.region(name) order by pg_temp.region(name)) from unnest(regions) as name)
  )
$$;

/** 워커가 한 번 도는 것처럼 지금 보낼 것을 모두 보내고 "학생기기 종류" 글자로 준다. */
create function pg_temp.tick(clock text) returns text language plpgsql as $$
declare
  messages jsonb;
begin
  perform pg_temp.at(clock);
  perform public.prepare_notifications();
  messages := public.claim_deliveries(1000);
  perform public.record_deliveries(
    (select jsonb_agg(message || '{"status": "sent"}') from jsonb_array_elements(messages) as message)
  );
  return coalesce((
    select string_agg(
      (message ->> 'pushToken') || ' ' || (message ->> 'kind')
        || coalesce(' ' || (message ->> 'deadlineStage'), '')
        || case when (message ->> 'includesApplyStart')::boolean then '+start' else '' end,
      ', ' order by message ->> 'pushToken', message ->> 'kind'
    )
    from jsonb_array_elements(messages) as message
  ), '');
end
$$;

/** 최종 점검을 마치고 워커가 한 번 돈다. */
create function pg_temp.batch(clock text) returns text language plpgsql as $$
begin
  perform pg_temp.at(clock);
  insert into public.daily_run (run_date, final_checked_at) values (public.korean_today(), now());
  return pg_temp.tick(clock);
end
$$;

/** 날짜마다 일괄 발송을 하고 보낸 것만 "날: 내용"으로 모은다. */
create function pg_temp.batches(days integer[]) returns text language plpgsql as $$
declare
  day integer;
  sent text;
  result text[] := '{}';
begin
  foreach day in array days loop
    sent := pg_temp.batch(format('12-%s 09:25', day));
    if sent <> '' then
      result := result || format('%s: %s', day, sent);
    end if;
  end loop;
  return array_to_string(result, ' / ');
end
$$;

/** 공고·학생·수집 기록을 비우고 새 사례를 시작한다. */
create function pg_temp.reset() returns void language plpgsql as $$
declare
  notice_ids uuid[] := array(select notice_id from public.source_post where external_post_id like 'n-%');
begin
  delete from auth.users where email like '%@example.com';
  update public.source_post set notice_id = null where notice_id = any (notice_ids);
  delete from public.notice where id = any (notice_ids);
  delete from public.source_post where external_post_id like 'n-%';
  delete from public.crawl_attempt;
  delete from public.daily_run;
end
$$;

-- 로컬 가상 공고의 예약이 섞이지 않게 숨긴다.
update public.notice set deleted_at = now();

-- 알림 허용과 대상 -----------------------------------------------------------

select pg_temp.at('12-01 10:00');
select pg_temp.join_app('가', 1);
select pg_temp.at('12-02 09:05');
select pg_temp.post('1');
select is(pg_temp.tick('12-02 09:06'), '', '새 공고를 발견해도 일괄 발송 전에는 보내지 않는다');
select is(pg_temp.batch('12-02 09:25'), '가폰 new', '일괄 발송 때 신규 알림을 보낸다');
select is(pg_temp.tick('12-02 09:26'), '', '일괄 발송은 하루 한 번이다');
select pg_temp.at('12-03 08:00');
select pg_temp.join_app('나', 1);
select is(pg_temp.batch('12-03 09:25'), '', '나중에 가입한 학생은 지난 신규 알림을 받지 않는다');

select pg_temp.reset();
select pg_temp.at('12-02 09:05');
select pg_temp.join_app('가', 1, '{여수시}');
select pg_temp.join_app('나', 1, '{순천시}');
select pg_temp.join_app('다', 2, '{여수시}');
select pg_temp.join_app('라', 1);
select pg_temp.join_app('마', 2, '{여수시,순천시}');
select pg_temp.post('1');
select is(pg_temp.batch('12-02 09:25'), '가폰 new, 나폰 new, 라폰 new', '기숙사는 저장한 학교 학생에게 모두 보낸다');
select pg_temp.at('12-03 09:05');
select pg_temp.post('2', pg_temp.hall('{여수시}'));
select is(pg_temp.batch('12-03 09:25'), '가폰 new, 다폰 new, 마폰 new', '지역학사는 학교와 관계없이 연고지역이 맞는 학생에게만 보낸다');
select pg_temp.at('12-04 09:05');
select pg_temp.post('3', pg_temp.hall('{전남광주통합특별시}'));
select pg_temp.post('4', pg_temp.hall('{목포시}'));
select is(
  pg_temp.batch('12-04 09:25'), '가폰 new, 나폰 new, 다폰 new, 마폰 new',
  '상위 지역 공고는 여러 지역이 맞아도 기기마다 한 번만 보내고 다른 시 공고는 보내지 않는다'
);
select pg_temp.at('12-05 09:05');
select pg_temp.post('5', pg_temp.hall(array(select name from public.region where level = 'nation')));
select is(pg_temp.batch('12-05 09:25'), '가폰 new, 나폰 new, 다폰 new, 마폰 new', '전국 모집은 연고지역을 저장한 모두에게 보낸다');
select pg_temp.at('12-06 09:05');
select pg_temp.post('6', pg_temp.hall(null));
select is(pg_temp.batch('12-06 09:25'), '', '모집 지역을 모르면 보내지 않는다');
select pg_temp.at('12-07 09:05');
select pg_temp.post('6', pg_temp.hall('{여수시}'));
select is(pg_temp.batch('12-07 09:25'), '가폰 new, 다폰 new, 마폰 new', '모집 지역을 확인하면 해당 학생에게만 신규로 알린다');

-- 조건 변경, 기기, 탈퇴 --------------------------------------------------------

select pg_temp.reset();
select pg_temp.at('12-10 08:00');
select pg_temp.join_app('가', 1);
select pg_temp.join_app('나', 2);
select pg_temp.post('1');
select pg_temp.choose('가', 2);
select pg_temp.choose('나', 1);
select is(pg_temp.batch('12-10 09:25'), '', '발송 직전에 학교를 바꾸면 이전 조건의 예약은 취소하고 지난 신규도 보내지 않는다');
select is(pg_temp.batches('{13}'), '13: 나폰 deadline d7', '바꾼 조건의 남은 마감 알림을 보낸다');
select pg_temp.at('12-13 10:00');
select pg_temp.choose('가', 1);
select is(pg_temp.tick('12-13 10:01'), '', '오늘 이미 나간 마감 알림은 조건을 바꿔도 보내지 않는다');
select is(pg_temp.batches('{17}'), '17: 가폰 deadline d3, 나폰 deadline d3', '되돌린 조건의 예약이 다시 살아난다');

select pg_temp.reset();
select pg_temp.at('12-10 08:00');
select pg_temp.join_app('가', 1);
select pg_temp.post('1');
select pg_temp.choose('가', 2);
select pg_temp.choose('가', 1);
select is(pg_temp.batch('12-10 09:25'), '가폰 new', '일괄 발송 전에 조건을 되돌리면 취소한 신규 알림을 되살린다');

select pg_temp.reset();
select pg_temp.at('12-10 08:00');
select pg_temp.join_app('가', 1, '{}', '{폰,태블릿}');
select pg_temp.post('1');
select public.save_device(pg_temp.user_id('가'), '폰', '가폰', false);
select is(pg_temp.batch('12-10 09:25'), '가태블릿 new', '알림을 끈 기기에는 보내지 않는다');
select public.save_device(pg_temp.user_id('가'), '폰', '가폰', true);
select is(pg_temp.tick('12-10 09:30'), '', '다시 허용해도 지난 알림은 보내지 않는다');
select is(pg_temp.batch('12-13 09:25'), '가태블릿 deadline d7, 가폰 deadline d7', '다시 허용하면 남은 일정부터 받는다');
select public.disconnect_device(pg_temp.user_id('가'), '폰');
select is(pg_temp.batch('12-17 09:25'), '가태블릿 deadline d3', '로그아웃한 기기만 발송을 멈춘다');
delete from auth.users where email = '가@example.com';
select pg_temp.join_app('가', 1);
select is(pg_temp.batch('12-18 09:25'), '', '탈퇴하면 남은 예약이 모두 지워진다');
select is(pg_temp.batch('12-19 09:25'), '가폰 deadline d1', '다시 가입하면 남은 마감 알림만 새로 받는다');

-- 신규 공고와 마감 알림 --------------------------------------------------------

select pg_temp.reset();
select pg_temp.at('12-10 09:05');
select pg_temp.join_app('가', 1);
select pg_temp.join_app('나', 1);
select public.save_device(pg_temp.user_id('나'), '폰', '나폰', false);
select pg_temp.post('1');
select is(
  pg_temp.batches('{10,11,13,14,17}'), '10: 가폰 new / 13: 가폰 deadline d7 / 17: 가폰 deadline d3',
  '신규 알림 뒤 마감 7일 전과 3일 전에 보낸다'
);
select public.save_device(pg_temp.user_id('나'), '폰', '나폰', true);
select is(
  pg_temp.batches('{18,19,20,21}'),
  '19: 가폰 deadline d1, 나폰 deadline d1 / 20: 가폰 deadline d0, 나폰 deadline d0',
  '18일에 허용한 학생은 19일과 20일 마감 알림만 받는다'
);

select pg_temp.reset();
select pg_temp.at('12-10 09:05');
select pg_temp.join_app('가', 1);
select pg_temp.at('12-13 09:05');
select pg_temp.post('1');
select is(pg_temp.tick('12-13 09:06'), '', '마감 7일 전에 발견해도 일괄 발송을 기다린다');
select is(pg_temp.batch('12-13 09:25'), '가폰 deadline d7', '새 공고가 마감 7일 전이면 마감 알림만 보낸다');
select pg_temp.at('12-17 09:05');
select pg_temp.post('2');
select is(pg_temp.batch('12-17 09:25'), '가폰 deadline d3, 가폰 deadline d3', '새 공고가 마감 3일 전이면 마감 알림만 보낸다');
select pg_temp.at('12-19 09:05');
select pg_temp.post('3');
select is(
  pg_temp.batch('12-19 09:25'), '가폰 deadline d1, 가폰 deadline d1, 가폰 deadline d1',
  '새 공고가 마감 1일 전이면 마감 알림만 보낸다'
);

select pg_temp.reset();
select pg_temp.at('12-17 08:00');
select pg_temp.join_app('가', 1);
select is(pg_temp.batch('12-17 09:25'), '', '보낼 것이 없는 일괄 발송');
select pg_temp.at('12-17 09:30');
select pg_temp.post('1');
select is(pg_temp.tick('12-17 09:30'), '가폰 new', '일괄 발송 뒤 올라온 공고는 신규만 바로 보내고 그날 마감 알림은 건너뛴다');
select is(
  pg_temp.batches('{18,19,20}'), '19: 가폰 deadline d1 / 20: 가폰 deadline d0', '다음 마감 알림은 일정대로 보낸다'
);

select pg_temp.reset();
select pg_temp.at('12-20 09:15');
select pg_temp.join_app('가', 1);
select pg_temp.post('1');
select is(pg_temp.tick('12-20 09:15'), '가폰 deadline d0', '마감 당일 처음 발견하면 D-day 알림만 바로 보낸다');
select is(pg_temp.post('1'), 'unchanged', '같은 글을 다시 수집한다');
select is(pg_temp.tick('12-20 09:20') || pg_temp.batch('12-20 09:25'), '', '재수집과 일괄 발송 때 다시 보내지 않는다');
select pg_temp.at('12-20 10:00');
select pg_temp.post('2');
select is(pg_temp.tick('12-20 10:00'), '가폰 deadline d0', '일괄 발송 뒤에 발견한 당일 마감 공고도 D-day로 한 번만 보낸다');
select pg_temp.post('3', '{"deadlineTime": "09:59"}');
select is(pg_temp.tick('12-20 10:01'), '', '이미 접수가 끝난 공고는 보내지 않는다');

select pg_temp.reset();
select pg_temp.at('12-18 08:00');
select pg_temp.join_app('가', 1);
select pg_temp.post('1', '{"deadlineTime": "09:10"}');
select is(
  pg_temp.batches('{18,19,20}'), '18: 가폰 new / 19: 가폰 deadline d1', '일괄 발송 전에 접수가 끝나면 당일 알림을 생략한다'
);

-- 접수 시작과 공고 변경 --------------------------------------------------------

select pg_temp.reset();
select pg_temp.at('12-03 08:00');
select pg_temp.join_app('가', 1);
select pg_temp.post('1', '{"type": "rolling", "deadlineDate": null, "deadlineTime": null, "applyStartDate": "2026-12-10", "applyStartTime": "14:00"}');
select is(
  pg_temp.batches('{3,9,10,11}'), '3: 가폰 new / 10: 가폰 apply_start', '마감일이 없는 공고도 신규와 접수 시작을 알린다'
);
select pg_temp.at('12-18 09:05');
select pg_temp.post('1', '{"deadlineDate": "2026-12-20", "deadlineTime": "18:00"}');
select is(
  pg_temp.batches('{18,19,20}'), '19: 가폰 deadline d1 / 20: 가폰 deadline d0',
  '몰랐던 마감일을 알게 되면 정정은 보내지 않고 남은 마감 알림만 보낸다'
);

select pg_temp.reset();
select pg_temp.at('12-10 08:00');
select pg_temp.join_app('가', 1);
select pg_temp.post('1', '{"applyStartDate": "2026-12-17"}');
select is(
  pg_temp.batches('{10,17}'), '10: 가폰 new / 17: 가폰 deadline d3+start', '접수 시작과 마감 3일 전이 겹치면 한 건으로 합친다'
);
select pg_temp.at('12-18 08:00');
select pg_temp.post('2', '{"applyStartDate": "2026-12-18", "deadlineDate": "2026-12-30"}');
select is(pg_temp.batches('{18}'), '18: 가폰 new', '접수 시작일에 처음 발견하면 신규 한 건만 보낸다');

select pg_temp.reset();
select pg_temp.at('12-14 08:00');
select pg_temp.join_app('가', 1);
select pg_temp.post('1');
select is(pg_temp.batch('12-14 09:25'), '가폰 new', '단축 전 신규 알림');
select pg_temp.at('12-15 09:05');
select pg_temp.post('1', '{"deadlineDate": "2026-12-18"}');
select is(pg_temp.tick('12-15 09:05'), '', '오늘이 아닌 날로 단축되면 일괄 발송을 기다린다');
select is(
  pg_temp.batches('{15,17,18,19,20}'),
  '15: 가폰 shortened / 17: 가폰 deadline d1 / 18: 가폰 deadline d0',
  '단축은 한 건으로 알리고 이전 예약 대신 새 일정으로 보낸다'
);

select pg_temp.reset();
select pg_temp.at('12-14 08:00');
select pg_temp.join_app('가', 1);
select pg_temp.post('1');
select pg_temp.batch('12-14 09:25');
select pg_temp.at('12-15 09:05');
select pg_temp.post('1', '{"deadlineDate": "2026-12-15"}');
select is(pg_temp.tick('12-15 09:05'), '가폰 shortened', '마감이 오늘로 당겨지면 바로 한 건 보낸다');
select is(pg_temp.batch('12-15 09:25'), '', '오늘로 당겨진 공고는 일괄 발송에서 뺀다');

select pg_temp.reset();
select pg_temp.at('12-10 08:00');
select pg_temp.join_app('가', 1);
select pg_temp.post('1');
select pg_temp.batch('12-10 09:25');
select pg_temp.at('12-11 09:05');
select pg_temp.post('1');
select is(pg_temp.batch('12-11 09:25'), '', '확인 시각만 바뀌면 보내지 않는다');
select pg_temp.at('12-12 09:05');
select pg_temp.post('1', '{"costText": "월 20만 원"}');
select is(pg_temp.batch('12-12 09:25'), '가폰 corrected', '비용이 바뀌면 정정을 한 번 알린다');
select pg_temp.at('12-13 09:05');
select pg_temp.post('1', '{"cancelled": true}');
select is(
  pg_temp.batches('{13,17,19,20}'), '13: 가폰 cancelled', '모집이 취소되면 취소만 알리고 남은 예약을 취소한다'
);
select is(pg_temp.post('2', '{"enrollmentStatuses": ["신입생"], "deadlineDate": "2026-12-29"}'), 'published', '상세에 없는 값을 가진 공고');
select pg_temp.tick('12-20 10:00');
select pg_temp.post('2', '{"enrollmentStatuses": ["재학생"]}');
select is(pg_temp.tick('12-20 10:10'), '', '모집 상세에 보이지 않는 값이 바뀌면 보내지 않는다');

-- 마감 연장과 중복 방지 --------------------------------------------------------

select pg_temp.reset();
select pg_temp.at('12-10 08:00');
select pg_temp.join_app('가', 1);
select pg_temp.post('1');
select pg_temp.batches('{10,13,17,19}');
select pg_temp.at('12-20 09:05');
select pg_temp.post('1', '{"deadlineDate": "2026-12-30"}');
select is(pg_temp.post('1'), 'unchanged', '같은 연장 공지를 다시 수집한다');
select is(pg_temp.tick('12-20 09:06'), '', '연장은 일괄 발송을 기다린다');
select is(
  pg_temp.batches('{20,23,27,29,30}'),
  '20: 가폰 extended / 23: 가폰 deadline d7 / 27: 가폰 deadline d3 / 29: 가폰 deadline d1 / 30: 가폰 deadline d0',
  '연장한 날은 연장 알림만 보내고 새 일정으로 다시 보낸다'
);

select pg_temp.reset();
select pg_temp.at('12-10 08:00');
select pg_temp.join_app('가', 1);
select pg_temp.post('1');
select pg_temp.batches('{10,13}');
select pg_temp.at('12-15 09:05');
select pg_temp.post('1', '{"deadlineDate": "2026-12-30"}');
select is(pg_temp.batches('{15,17,19,20}'), '15: 가폰 extended', '연장하면 기존 일정의 예약을 보내지 않는다');

select pg_temp.reset();
select pg_temp.at('12-19 08:00');
select pg_temp.join_app('가', 1);
select pg_temp.post('1');
select is(pg_temp.batches('{19,20}'), '19: 가폰 deadline d1 / 20: 가폰 deadline d0', '연장 전 당일 알림까지 보낸다');
select pg_temp.at('12-20 09:30');
select pg_temp.post('1', '{"deadlineDate": "2026-12-23"}');
select is(pg_temp.tick('12-20 09:30'), '가폰 extended', '일괄 발송 뒤 연장되면 연장만 바로 보내고 그날 D-3은 건너뛴다');
select is(
  pg_temp.batches('{21,22,23}'), '22: 가폰 deadline d1 / 23: 가폰 deadline d0', '새 마감일의 남은 알림을 보낸다'
);

-- 일정이 취소된 뒤 늦게 실행되는 발송과 숨긴 공고
select pg_temp.reset();
select pg_temp.at('12-17 08:00');
select pg_temp.join_app('가', 1);
select pg_temp.post('1');
select pg_temp.post('2', '{"title": "숨길 공고"}');
insert into public.daily_run (run_date, final_checked_at) values (public.korean_today(), now());
select public.prepare_notifications();
select pg_temp.post('1', '{"deadlineDate": "2026-12-30"}');
update public.source_post set blocked_at = now() where external_post_id = 'n-2';
select is(public.claim_deliveries(100), '[]', '발송 대상으로 정한 뒤에 일정이 바뀌거나 공고를 숨기면 보내지 않는다');
select is(pg_temp.tick('12-17 09:30'), '가폰 extended', '바뀐 공고는 연장만 알린다');
select is(pg_temp.batches('{19}'), '', '숨긴 공고는 마감 알림도 보내지 않는다');
update public.source_post set blocked_at = null where external_post_id = 'n-2';
select is(pg_temp.batches('{20}'), '20: 가폰 deadline d0', '되살리면 지난 알림 없이 남은 알림만 보낸다');

-- 수집 실패 ----------------------------------------------------------------

select pg_temp.reset();
select pg_temp.at('12-17 08:00');
select pg_temp.join_app('가', 1);
select pg_temp.post('1');
select pg_temp.at('12-17 09:10');
insert into public.daily_run (run_date) values (public.korean_today());
select is(pg_temp.tick('12-17 12:00'), '', '최종 점검이 끝나지 않으면 일괄 발송하지 않는다');
select is(
  pg_temp.batch('12-18 09:25'), '가폰 new', '일괄 발송이 없던 날의 신규 소식은 다음 일괄 발송에서 알리고 지난 마감 알림은 버린다'
);

-- 접수 여부 확인과 재시도 -------------------------------------------------------

/** 기기마다 결과를 남기며 한 번 보낸다. 결과에 없는 기기는 접수로 본다. */
create function pg_temp.deliver(results jsonb) returns text language plpgsql as $$
declare
  messages jsonb := public.claim_deliveries(100);
begin
  perform public.record_deliveries((
    select jsonb_agg(message || coalesce(results -> (message ->> 'pushToken'), '{"status": "sent"}'))
    from jsonb_array_elements(messages) as message
  ));
  return coalesce((
    select string_agg(message ->> 'pushToken', ', ' order by message ->> 'pushToken')
    from jsonb_array_elements(messages) as message
  ), '');
end
$$;

/** 마지막 시도에서 1분이 지난 것처럼 만든다. */
create function pg_temp.wait_minute() returns void language sql as $$
  update public.notification_delivery set last_attempt_at = last_attempt_at - interval '1 minute'
$$;

create function pg_temp.result_of(token text) returns text language sql as $$
  select concat_ws(' ', status, attempt_count, error_message, case when sent_at is not null then '발송 시각' end)
  from public.notification_delivery
  join public.device on device.id = device_id
  where push_token = token
$$;

/** 휴대폰은 접수되고 태블릿은 첫 응답이 없는 상황을 만든다. */
create function pg_temp.lose_first_answer() returns void language plpgsql as $$
begin
  perform pg_temp.reset();
  perform pg_temp.at('12-10 08:00');
  perform pg_temp.join_app('가', 1, '{}', '{폰,태블릿}');
  perform pg_temp.post('1');
  insert into public.daily_run (run_date, final_checked_at) values (public.korean_today(), now());
  perform public.prepare_notifications();
  perform pg_temp.deliver('{"가태블릿": {"status": "unknown", "errorMessage": "시간 초과"}}');
end
$$;

select pg_temp.lose_first_answer();
select is(pg_temp.result_of('가폰'), 'sent 1 발송 시각', '접수된 기기는 발송 시각을 남긴다');
select is(pg_temp.result_of('가태블릿'), 'unknown 1 시간 초과', '응답이 없던 기기는 원인을 남긴다');
select is(pg_temp.deliver('{}'), '', '바로 다시 보내지 않는다');
select pg_temp.wait_minute();
select is(pg_temp.deliver('{}'), '가태블릿', '응답이 없던 기기에만 한 번 더 보낸다');
select is(pg_temp.result_of('가태블릿'), 'sent 2 발송 시각', '두 번째에 접수되면 sent와 발송 시각을 남긴다');
select ok(
  (select max(last_attempt_at) = now() from public.notification_delivery), '마지막 시도 시각은 두 번째 요청 시각이다'
);

select pg_temp.lose_first_answer();
select pg_temp.wait_minute();
select pg_temp.deliver('{"가태블릿": {"status": "failed", "errorMessage": "DeviceNotRegistered"}}');
select is(pg_temp.result_of('가태블릿'), 'failed 2 DeviceNotRegistered', '두 번째에 실패 응답을 받으면 오류를 남긴다');

select pg_temp.lose_first_answer();
select pg_temp.wait_minute();
select pg_temp.deliver('{"가태블릿": {"status": "unknown", "errorMessage": "시간 초과"}}');
select is(pg_temp.result_of('가태블릿'), 'unknown 2 시간 초과', '두 번 모두 응답이 없으면 확인 불가로 남긴다');
select pg_temp.wait_minute();
select is(pg_temp.deliver('{}'), '', '세 번째로 보내지 않는다');

select pg_temp.lose_first_answer();
select pg_temp.wait_minute();
select public.claim_deliveries(100);
select pg_temp.wait_minute();
select is(pg_temp.deliver('{}'), '', '두 번째 요청 중에 워커가 멈춰도 세 번째로 보내지 않는다');
select is(
  pg_temp.result_of('가태블릿'), 'unknown 2 발송 작업이 결과를 기록하기 전에 멈춤', '멈춘 발송은 확인 불가로 남긴다'
);

select pg_temp.lose_first_answer();
select pg_temp.wait_minute();
select public.disconnect_device(pg_temp.user_id('가'), '태블릿');
select is(pg_temp.deliver('{}'), '', '다시 보내기 전에 로그아웃하면 보내지 않는다');

-- 수집 장애와 관리자 메일 --------------------------------------------------------

/** 보낼 메일의 종류를 준다. */
create function pg_temp.emails() returns text language sql as $$
  select coalesce(string_agg(email ->> 'type', ', ' order by position), '')
  from jsonb_array_elements(public.list_admin_emails()) with ordinality as item (email, position)
$$;

/** 보낼 메일에 모두 같은 결과를 남긴다. */
create function pg_temp.finish_emails(status text) returns void language sql as $$
  select public.record_admin_email(email ->> 'type', email ->> 'id', status)
  from jsonb_array_elements(public.list_admin_emails()) as email
$$;

select pg_temp.reset();
update public.board set last_success_at = '2026-12-09 09:10+09' where id = 'c0000000-0000-4000-8000-000000000001';
select public.open_incident('c0000000-0000-4000-8000-000000000001', '로그인 만료', 0);
select is(
  public.list_admin_emails() -> 0 #- '{id}',
  jsonb_build_object(
    'type', 'failure', 'boardName', '알림기관 공지', 'lastSuccessAt', '2026-12-09 09:10+09'::timestamptz,
    'cause', '로그인 만료', 'retryCount', 0, 'recoveredAt', null
  ),
  '장애 메일에 게시판, 마지막 성공 시각, 원인, 재시도 횟수를 담는다'
);
select public.close_incident('c0000000-0000-4000-8000-000000000001');
select is(pg_temp.emails(), 'failure', '장애 메일이 나가기 전에는 복구 메일을 보내지 않는다');
select pg_temp.finish_emails('sent');
select is(pg_temp.emails(), 'recovery', '장애 메일이 나간 뒤 복구 메일을 보낸다');
select pg_temp.finish_emails('sent');
select is(pg_temp.emails(), '', '보낸 메일은 다시 보내지 않는다');

delete from public.incident;
select public.open_incident('c0000000-0000-4000-8000-000000000001', '접속 오류', 2);
select public.close_incident('c0000000-0000-4000-8000-000000000001');
select pg_temp.finish_emails('failed');
select is(pg_temp.emails(), '', '장애 메일이 실패하면 복구 메일도 보내지 않는다');

select pg_temp.join_app('가', 1);
select public.create_inquiry(pg_temp.user_id('가'), '가상 문의');
select is(public.list_admin_emails() -> 0 ->> 'content', '가상 문의', '문의가 오면 내용을 메일로 보낸다');
select pg_temp.finish_emails('failed');
select is((select email_status from public.inquiry where user_id = pg_temp.user_id('가')), 'failed', '문의 메일의 실패를 남긴다');

-- 경보 --------------------------------------------------------------------

insert into public.board (id, source_type, operator_name, name, list_url)
select ('c0000000-0000-4000-8000-0000000001' || lpad(no::text, 2, '0'))::uuid, 'official_board', '경보기관', no::text, 'https://alert.example.ac.kr/' || no
from generate_series(1, 10) as no;

/** 게시판 10곳 중 일부만 성공한 날의 일괄 발송 뒤 점검을 한다. */
create function pg_temp.check_day(clock text, success_count integer) returns text language plpgsql as $$
begin
  perform pg_temp.at(clock);
  insert into public.daily_run (run_date, final_checked_at, batch_sent_at)
  values (public.korean_today(), now(), now() - interval '9 minutes')
  on conflict (run_date) do update set batch_sent_at = excluded.batch_sent_at;
  insert into public.crawl_attempt (run_date, board_id, attempt_no, status)
  select public.korean_today(), id, 0, case when name::integer <= success_count then 'success' else 'failed' end
  from public.board where operator_name = '경보기관';
  perform public.check_daily_run();
  if pg_temp.emails() <> '' then
    return '너무 이른 점검';
  end if;
  update public.daily_run set batch_sent_at = batch_sent_at - interval '1 minute' where run_date = public.korean_today();
  perform public.check_daily_run();
  return (select alert_cause from public.daily_run where run_date = public.korean_today());
end
$$;

select is(pg_temp.check_day('12-10 09:40', 9), null, '성공률이 90%이고 중복이 없으면 경보가 없다');
select is(pg_temp.emails(), '', '경보가 없으면 메일도 없다');
select is(
  pg_temp.check_day('12-11 09:40', 8), '게시판 수집 성공률 90% 미만(10곳 중 8곳 성공)', '성공률이 90% 미만이면 경보를 남긴다'
);
select is(pg_temp.emails(), 'alert', '경보 메일을 예약한다');
select pg_temp.finish_emails('sent');
select public.check_daily_run();
select is(pg_temp.emails(), '', '점검은 하루 한 번만 한다');

select pg_temp.at('12-13 08:00');
select pg_temp.post('1');
select is(pg_temp.batch('12-13 09:25'), '가폰 deadline d7', '중복 사례의 첫 발송');
insert into public.notification (user_id, notice_id, kind, schedule_version, deadline_stage, scheduled_date, status)
values (pg_temp.user_id('가'), pg_temp.notice_id('1'), 'deadline', 2, 'd7', public.korean_today(), 'sent');
insert into public.notification_delivery (notification_id, device_id, status, attempt_count, sent_at)
select notification.id, device.id, 'sent', 1, clock_timestamp()
from public.notification
join public.device on device.user_id = notification.user_id
where schedule_version = 2;
-- 시험은 한 트랜잭션이라 시각이 같다. 지난 점검을 과거로 옮긴다.
update public.daily_run set checked_at = now() - interval '1 day' where checked_at is not null;
select is(pg_temp.check_day('12-13 09:40', 10), '같은 알림 중복 발송 1건', '같은 기기에 두 번 나간 알림이 있으면 경보를 남긴다');

select * from finish();
rollback;
