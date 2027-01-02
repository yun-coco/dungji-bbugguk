-- 수집 작업의 서버 기능(functions/crawl)이 부르는 함수. 규칙은 docs/app/MVP/5. CRAWLING.md를 따른다.
-- 받아들일 수 없는 요청은 이유를 message에 담은 예외(P0001)로 알린다.

-- 수집 작업이 살아 있는지 알 수 있게 요청이 올 때마다 남기는 시각
alter table public.daily_run add column last_signal_at timestamptz not null default now();

create function public.korean_today()
returns date
language sql
stable
set search_path = ''
as $$
  select (now() at time zone 'Asia/Seoul')::date;
$$;

/** 오늘 수집이 진행 중인지 확인하고 생존 신호를 남긴다. */
create function public.signal_run()
returns void
language plpgsql
set search_path = ''
as $$
begin
  update public.daily_run
  set last_signal_at = now()
  where run_date = public.korean_today() and final_checked_at is null;

  if not found then
    if exists (select from public.daily_run where run_date = public.korean_today()) then
      raise exception 'run_finished';
    end if;
    raise exception 'run_not_started';
  end if;
end
$$;

-- 장애 --------------------------------------------------------------------

/** 장애를 열고 메일을 한 번 예약한다. 이미 진행 중인 장애가 있으면 그대로 둔다. */
create function public.open_incident(p_board_id uuid, p_cause text, p_retry_count integer)
returns void
language sql
set search_path = ''
as $$
  with opened as (
    insert into public.incident (board_id, cause, retry_count)
    values (p_board_id, p_cause, p_retry_count)
    on conflict (board_id) where closed_at is null do nothing
    returning id
  )
  insert into public.admin_email (incident_id, kind)
  select id, 'failure' from opened;
$$;

/** 장애를 닫는다. 장애 메일이 나갔거나 나갈 예정이면 복구 메일을 한 번 예약한다. */
create function public.close_incident(p_board_id uuid)
returns void
language sql
set search_path = ''
as $$
  with closed as (
    update public.incident
    set closed_at = now()
    where board_id = p_board_id and closed_at is null
    returning id
  )
  insert into public.admin_email (incident_id, kind)
  select closed.id, 'recovery'
  from closed
  join public.admin_email as failure
    on failure.incident_id = closed.id and failure.kind = 'failure' and failure.status <> 'failed';
$$;

create function public.describe_crawl_error(p_type text, p_message text)
returns text
language sql
immutable
set search_path = ''
as $$
  select case p_type
    when 'connection' then '접속 오류'
    when 'timeout' then '시간 초과'
    when 'login_expired' then '로그인 만료'
    when 'structure_changed' then '게시판 구조 변경'
    else '실행 기록 없음'
  end || coalesce(': ' || p_message, '');
$$;

/** 오늘 한 번도 성공하지 못한 운영 대상 게시판과 마지막 시도 */
create function public.list_unfinished_boards()
returns table (board_id uuid, retry_count integer, cause text)
language sql
stable
set search_path = ''
as $$
  select
    board.id,
    coalesce(latest.attempt_no, 0),
    public.describe_crawl_error(latest.error_type, latest.error_message)
  from public.board
  left join lateral (
    select attempt_no, error_type, error_message
    from public.crawl_attempt
    where crawl_attempt.board_id = board.id and run_date = public.korean_today()
    order by attempt_no desc
    limit 1
  ) as latest on true
  where board.is_active
    and not exists (
      select from public.crawl_attempt
      where crawl_attempt.board_id = board.id
        and run_date = public.korean_today()
        and status = 'success'
    );
$$;

/**
 * 수집 작업이 시작되지 않았거나 중간에 멈췄는지 수집 작업과 따로 확인한다.
 * 장애만 기록하고 최종 점검은 하지 않으므로 일괄 발송은 시작되지 않는다.
 */
create function public.detect_stalled_run(p_now timestamptz default now())
returns void
language plpgsql
set search_path = ''
as $$
declare
  -- 09:00에 시작한 작업을 기다려 주는 시간이자, 신호가 끊겼다고 보는 시간
  patience constant interval := '30 minutes';
  run public.daily_run;
  stalled_cause text;
begin
  if (p_now at time zone 'Asia/Seoul')::time < time '09:00' + patience then
    return;
  end if;

  select * into run from public.daily_run where run_date = public.korean_today();
  if run.run_date is null then
    stalled_cause := '수집 작업이 시작되지 않음';
  elsif run.final_checked_at is null and run.last_signal_at < p_now - patience then
    stalled_cause := '수집 작업이 중단됨';
  else
    return;
  end if;

  perform public.open_incident(unfinished.board_id, stalled_cause, unfinished.retry_count)
  from public.list_unfinished_boards() as unfinished;
end
$$;

-- 회차 --------------------------------------------------------------------

/** 회차마다 수집할 게시판. 재시도는 접속 오류, 시간 초과, 기록 누락만 한다. */
create function public.list_round_boards(p_round integer)
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select board.id
  from public.board
  where board.is_active
    and (
      p_round = 0
      or exists (
        select from public.crawl_attempt
        where crawl_attempt.board_id = board.id
          and run_date = public.korean_today()
          and attempt_no = p_round - 1
          and (status = 'missing' or (status = 'failed' and error_type in ('connection', 'timeout')))
      )
    );
$$;

/** 지금 회차와 그 회차에서 아직 끝나지 않은 게시판. 중간에 멈춘 작업도 여기서 이어간다. */
create function public.get_run()
returns jsonb
language plpgsql
stable
set search_path = ''
as $$
declare
  current_round integer := 0;
  pending jsonb;
begin
  for round in 0..2 loop
    exit when round > 0 and not exists (select from public.list_round_boards(round));
    current_round := round;

    select jsonb_agg(
      jsonb_build_object('id', board.id, 'operatorName', board.operator_name, 'name', board.name)
      order by board.operator_name collate "C", board.name collate "C", board.id
    )
    into pending
    from public.list_round_boards(round) as target (board_id)
    join public.board on board.id = target.board_id
    where not exists (
      select from public.crawl_attempt
      where crawl_attempt.board_id = board.id
        and run_date = public.korean_today()
        and attempt_no = round
        and status <> 'running'
    );
    exit when pending is not null;
  end loop;

  return (
    select jsonb_build_object(
      'runDate', run_date,
      'round', current_round,
      'boards', coalesce(pending, '[]'),
      'finished', final_checked_at is not null
    )
    from public.daily_run
    where run_date = public.korean_today()
  );
end
$$;

/** 오늘 수집을 시작하거나 이어간다. */
create function public.start_run()
returns jsonb
language plpgsql
set search_path = ''
as $$
begin
  insert into public.daily_run (run_date)
  values (public.korean_today())
  on conflict (run_date) do update set last_signal_at = now();

  return public.get_run();
end
$$;

/**
 * 회차를 끝낸다. 기록이 없는 게시판은 누락으로 남긴다.
 * 더 시도할 게시판이 없으면 최종 점검을 하고, 끝내 성공하지 못한 게시판마다 장애를 연다.
 */
create function public.finish_round(p_round integer)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  current_round integer;
begin
  perform from public.daily_run where run_date = public.korean_today() for update;
  perform public.signal_run();

  current_round := (public.get_run() ->> 'round')::integer;
  if p_round > current_round then
    raise exception 'wrong_round';
  elsif p_round < current_round then
    return public.get_run();
  end if;

  if exists (
    select from public.crawl_attempt
    where run_date = public.korean_today() and status = 'running'
  ) then
    raise exception 'boards_running';
  end if;

  insert into public.crawl_attempt (run_date, board_id, attempt_no, status, error_type)
  select public.korean_today(), target.board_id, p_round, 'missing', 'not_run'
  from public.list_round_boards(p_round) as target (board_id)
  on conflict (run_date, board_id, attempt_no) do nothing;

  if p_round = 2 or not exists (select from public.list_round_boards(p_round + 1)) then
    update public.daily_run set final_checked_at = now() where run_date = public.korean_today();
    perform public.open_incident(unfinished.board_id, unfinished.cause, unfinished.retry_count)
    from public.list_unfinished_boards() as unfinished;
  end if;

  return public.get_run();
end
$$;

-- 게시판 하나 ---------------------------------------------------------------

/** 게시판을 읽을 때 필요한 정보. 이미 본 글은 다시 읽을지와 저장한 값을 함께 준다. */
create function public.get_board_guide(p_board_id uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'id', board.id,
    'operatorName', board.operator_name,
    'name', board.name,
    'listUrl', board.list_url,
    'facilities', (
      select coalesce(
        jsonb_agg(
          jsonb_build_object(
            'id', facility.id,
            'name', facility.name,
            'type', facility.type,
            'address', facility.address,
            'school', case
              when school.id is not null then jsonb_build_object(
                'id', school.id,
                'name', school.name,
                'campusName', school.campus_name,
                'aliases', school.aliases,
                'excludedTerms', school.excluded_terms
              )
            end
          )
          order by facility.name collate "C"
        ),
        '[]'
      )
      from public.board_facility
      join public.facility on facility.id = board_facility.facility_id
      left join public.school on school.id = facility.school_id
      where board_facility.board_id = board.id
    ),
    'knownPosts', (
      select coalesce(
        jsonb_agg(
          jsonb_build_object(
            'externalPostId', source_post.external_post_id,
            'url', source_post.url,
            'shouldRead', source_post.blocked_at is null and (
              source_post.review_status = 'needs_review'
              or (
                notice.deleted_at is null
                and notice.cancelled_at is null
                and coalesce(notice.deadline_date >= public.korean_today(), notice.id is not null)
              )
            ),
            'savedValues', case
              when source_post.blocked_at is null then source_post.analysis -> 'applied'
            end
          )
          order by source_post.discovered_at desc, source_post.external_post_id
        ),
        '[]'
      )
      from public.source_post
      left join public.notice on notice.id = source_post.notice_id
      where source_post.board_id = board.id
    )
  )
  from public.board
  where board.id = p_board_id;
$$;

/** 지금 회차의 게시판 하나를 읽기 시작한다. 읽다가 끊긴 게시판은 다시 시작할 수 있다. */
create function public.start_attempt(p_board_id uuid)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  current_round integer;
begin
  perform public.signal_run();

  current_round := (public.get_run() ->> 'round')::integer;
  if p_board_id not in (select public.list_round_boards(current_round)) then
    raise exception 'board_not_in_round';
  end if;

  insert into public.crawl_attempt (run_date, board_id, attempt_no, status, started_at)
  values (public.korean_today(), p_board_id, current_round, 'running', now())
  on conflict (run_date, board_id, attempt_no) do update set started_at = now()
  where crawl_attempt.status = 'running';
  if not found then
    raise exception 'board_not_in_round';
  end if;

  return public.get_board_guide(p_board_id);
end
$$;

/** 게시판 하나의 결과를 남긴다. 로그인 만료와 구조 변경은 바로 장애로 알린다. */
create function public.finish_attempt(
  p_board_id uuid,
  p_status text,
  p_error_type text,
  p_error_message text
)
returns void
language plpgsql
set search_path = ''
as $$
declare
  finished_round integer;
begin
  perform public.signal_run();

  update public.crawl_attempt
  set status = p_status,
      finished_at = now(),
      error_type = p_error_type,
      error_message = p_error_message
  where run_date = public.korean_today() and board_id = p_board_id and status = 'running'
  returning attempt_no into finished_round;
  if not found then
    raise exception 'board_not_started';
  end if;

  if p_status = 'success' then
    update public.board set last_success_at = now() where id = p_board_id;
    perform public.close_incident(p_board_id);
  elsif p_error_type in ('login_expired', 'structure_changed') then
    perform public.open_incident(
      p_board_id, public.describe_crawl_error(p_error_type, p_error_message), finished_round
    );
  end if;
end
$$;

-- 공고 --------------------------------------------------------------------
-- 원문의 analysis에 담는 값
--   read: 이번에 읽은 값. 모집 글이 아니면 null
--   values: 공고에 반영할 값. 처음에는 read와 같고 운영자가 확인하며 고칠 수 있다.
--   applied: 마지막으로 반영했을 때의 read. 다음 수집에서 바뀐 것을 찾는 기준이라,
--            운영자가 고친 값을 같은 원문이 되돌리지 않는다. 반영한 적이 없으면 없다.
--   evidence: 근거 문장, reasons: 운영자 확인이 필요한 이유
--   updatesPostId: 이 글이 고치는 모집 글의 글 ID(연장·취소 안내처럼 따로 올라온 글)

/** 공고의 지금 값을 원문에서 읽은 값과 같은 모양으로 준다. */
create function public.get_notice_values(p_notice_id uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'type', notice.type,
    'title', notice.title,
    'applyStartDate', notice.apply_start_date,
    'applyStartTime', to_char(notice.apply_start_time, 'HH24:MI'),
    'deadlineDate', notice.deadline_date,
    'deadlineTime', to_char(notice.deadline_time, 'HH24:MI'),
    'costText', notice.cost_text,
    'enrollmentStatuses', to_jsonb(notice.enrollment_statuses),
    'facilityIds', (
      select coalesce(jsonb_agg(facility_id order by facility_id), '[]')
      from public.notice_facility
      where notice_id = notice.id
    ),
    'schoolIds', (
      select coalesce(jsonb_agg(school_id order by school_id), '[]')
      from public.notice_school
      where notice_id = notice.id
    ),
    'regionCodes', (
      select jsonb_agg(region_code order by region_code collate "C")
      from public.notice_region
      where notice_id = notice.id
    ),
    'cancelled', notice.cancelled_at is not null
  )
  from public.notice
  where notice.id = p_notice_id;
$$;

/** 두 값에서 서로 다른 항목만 p_after 쪽 값으로 준다. */
create function public.pick_changes(p_before jsonb, p_after jsonb)
returns jsonb
language sql
immutable
set search_path = ''
as $$
  select coalesce(jsonb_object_agg(key, value), '{}')
  from jsonb_each(p_after)
  where value is distinct from p_before -> key;
$$;

/**
 * 원문에서 공고로 옮길 변경. 공고가 아니라 이 원문의 지난 값과 비교한다.
 * 그래야 연장 안내로 바뀐 마감일을, 그대로 남아 있는 처음 모집 글이 되돌리지 않는다.
 */
create function public.get_post_changes(p_analysis jsonb)
returns jsonb
language sql
immutable
set search_path = ''
as $$
  with changes as (
    select case
      when p_analysis ->> 'updatesPostId' is null then
        public.pick_changes(p_analysis -> 'applied', p_analysis -> 'values')
      when jsonb_typeof(p_analysis -> 'applied') = 'object' then
        public.pick_changes(p_analysis -> 'applied', p_analysis -> 'values')
          - '{type,title,facilityIds}'::text[]
      -- 안내 글은 바뀐 것만 적으므로 적힌 값만 옮긴다.
      else public.pick_changes(
        '{"cancelled": false, "schoolIds": []}',
        jsonb_strip_nulls(p_analysis -> 'values') - '{type,title,facilityIds}'::text[]
      )
    end as fields
  )
  -- 날짜가 바뀌면 시각도 같은 글의 값으로 바꾼다. 옛 시각이 새 날짜에 붙지 않게 한다.
  select fields
    || case when fields ? 'deadlineDate' then
      jsonb_build_object('deadlineTime', p_analysis -> 'values' -> 'deadlineTime') else '{}' end
    || case when fields ? 'applyStartDate' then
      jsonb_build_object('applyStartTime', p_analysis -> 'values' -> 'applyStartTime') else '{}' end
  from changes;
$$;

/** 합칠 공고를 찾는다. 비교할 값을 하나라도 모르면 찾지 않는다. */
create function public.find_same_notice(p_values jsonb)
returns uuid
language sql
stable
set search_path = ''
as $$
  with compared (keys) as (
    values (
      '{type,applyStartDate,deadlineDate,enrollmentStatuses,facilityIds,schoolIds,regionCodes}'::text[]
    )
  )
  select notice.id
  from public.notice, compared
  where notice.deadline_date = (p_values ->> 'deadlineDate')::date
    and notice.apply_start_date = (p_values ->> 'applyStartDate')::date
    and notice.enrollment_statuses is not null
    and notice.region_status <> 'unverified'
    and notice.deleted_at is null
    and notice.cancelled_at is null
    and not (p_values ->> 'cancelled')::boolean
    and not exists (
      select from unnest(compared.keys) as compared_key
      where public.get_notice_values(notice.id) -> compared_key
        is distinct from p_values -> compared_key
    )
  order by notice.published_at, notice.id
  limit 1;
$$;

/** 공고의 값을 p_values로 맞춘다. 학교와 지역에는 근거 원문을 남긴다. */
create function public.write_notice(p_notice_id uuid, p_values jsonb, p_post_id uuid)
returns void
language plpgsql
set search_path = ''
as $$
declare
  evidence jsonb := (select analysis -> 'evidence' from public.source_post where id = p_post_id);
  is_dormitory boolean := exists (
    select from public.facility
    where type = 'dormitory' and p_values -> 'facilityIds' ? id::text
  );
begin
  update public.notice
  set type = p_values ->> 'type',
      title = p_values ->> 'title',
      apply_start_date = (p_values ->> 'applyStartDate')::date,
      apply_start_time = (p_values ->> 'applyStartTime')::time,
      deadline_date = (p_values ->> 'deadlineDate')::date,
      deadline_time = (p_values ->> 'deadlineTime')::time,
      cost_text = p_values ->> 'costText',
      enrollment_statuses = case
        when jsonb_typeof(p_values -> 'enrollmentStatuses') = 'array' then
          array(select jsonb_array_elements_text(p_values -> 'enrollmentStatuses'))
      end,
      region_status = case
        when is_dormitory then 'not_applicable'
        when jsonb_typeof(p_values -> 'regionCodes') = 'array' then 'confirmed'
        else 'unverified'
      end,
      cancelled_at = case
        when (p_values ->> 'cancelled')::boolean then coalesce(cancelled_at, now())
      end
  where id = p_notice_id;

  delete from public.notice_facility
  where notice_id = p_notice_id and not p_values -> 'facilityIds' ? facility_id::text;
  insert into public.notice_facility (notice_id, facility_id)
  select p_notice_id, id from public.facility where p_values -> 'facilityIds' ? id::text
  on conflict do nothing;

  delete from public.notice_school
  where notice_id = p_notice_id and not p_values -> 'schoolIds' ? school_id::text;
  insert into public.notice_school (notice_id, school_id, source_post_id, evidence_text)
  select p_notice_id, id, p_post_id, evidence ->> 'schools'
  from public.school
  where p_values -> 'schoolIds' ? id::text
  on conflict do nothing;

  delete from public.notice_region
  where notice_id = p_notice_id
    and not coalesce(p_values -> 'regionCodes' ? region_code, false);
  insert into public.notice_region (notice_id, region_code, source_post_id, evidence_text)
  select p_notice_id, code, p_post_id, evidence ->> 'regions'
  from public.region
  where p_values -> 'regionCodes' ? code
  on conflict do nothing;
end
$$;

/** 마감 일정이 바뀐 방향. 모르던 날짜나 시각을 알게 된 것은 연장·단축이 아니다. */
create function public.compare_deadlines(p_before jsonb, p_after jsonb)
returns text
language sql
immutable
set search_path = ''
as $$
  select case
    when p_after ->> 'deadlineDate' > p_before ->> 'deadlineDate' then 'extended'
    when p_after ->> 'deadlineDate' < p_before ->> 'deadlineDate' then 'shortened'
    when p_after ->> 'deadlineDate' = p_before ->> 'deadlineDate' then
      case
        when p_after ->> 'deadlineTime' > p_before ->> 'deadlineTime' then 'extended'
        when p_after ->> 'deadlineTime' < p_before ->> 'deadlineTime' then 'shortened'
      end
  end;
$$;

/**
 * 원문에서 읽은 값을 공고에 반영한다. 새 공고를 만들거나, 같은 모집에 합치거나, 바뀐 것을 고친다.
 * notice_event는 항상 마지막에 넣는다. 알림 예약(6단계)은 이 줄이 들어올 때 같은 트랜잭션에서 만든다.
 */
create function public.publish_post(p_post_id uuid, p_review_status text)
returns text
language plpgsql
set search_path = ''
as $$
declare
  post public.source_post;
  target_id uuid;
  result text;
  before_values jsonb;
  after_values jsonb;
  event_type text;
  deadline_change text;
begin
  select * into strict post from public.source_post where id = p_post_id for update;
  target_id := post.notice_id;
  if target_id is null and post.analysis ->> 'updatesPostId' is not null then
    select notice_id into target_id
    from public.source_post
    where board_id = post.board_id and external_post_id = post.analysis ->> 'updatesPostId';
    if target_id is null then
      raise exception 'target_not_published';
    end if;
  end if;

  if jsonb_typeof(post.analysis -> 'values') = 'null' then
    result := 'ignored';
  elsif target_id is not null then
    before_values := public.get_notice_values(target_id);
    after_values := before_values || public.get_post_changes(post.analysis);
    result := case when after_values = before_values then 'unchanged' else 'changed' end;
  else
    after_values := post.analysis -> 'values';
    target_id := public.find_same_notice(after_values);
    result := case when target_id is null then 'published' else 'merged' end;
  end if;

  if result = 'published' then
    insert into public.notice (type, title, region_status)
    values (after_values ->> 'type', after_values ->> 'title', 'unverified')
    returning id into target_id;
  end if;

  update public.source_post
  set notice_id = target_id,
      analysis = analysis || jsonb_build_object('applied', analysis -> 'read', 'reasons', '[]'::jsonb),
      review_status = p_review_status
  where id = p_post_id;

  if result not in ('published', 'changed') then
    return result;
  end if;

  perform public.write_notice(target_id, after_values, p_post_id);

  if result = 'published' then
    event_type := 'new';
  else
    deadline_change := public.compare_deadlines(before_values, after_values);
    if deadline_change is not null then
      update public.notice set schedule_version = schedule_version + 1 where id = target_id;
    end if;
    event_type := case
      when (after_values ->> 'cancelled')::boolean and not (before_values ->> 'cancelled')::boolean
        then 'cancelled'
      else coalesce(deadline_change, 'corrected')
    end;
  end if;

  insert into public.notice_event (notice_id, type, before_value, after_value, source_post_id)
  values (
    target_id,
    event_type,
    case when event_type <> 'new' then public.pick_changes(after_values, before_values) end,
    case
      when event_type = 'new' then after_values
      else public.pick_changes(before_values, after_values)
    end,
    p_post_id
  );
  return result;
end
$$;

/** 시설·학교·지역이 이 게시판과 DB에 있는 값인지 확인한다. */
create function public.check_post_references(p_board_id uuid, p_values jsonb)
returns void
language plpgsql
stable
set search_path = ''
as $$
declare
  facility_types text[];
begin
  select array_agg(distinct facility.type) into facility_types
  from public.board_facility
  join public.facility on facility.id = board_facility.facility_id
  where board_facility.board_id = p_board_id and p_values -> 'facilityIds' ? facility.id::text
  having count(*) = jsonb_array_length(p_values -> 'facilityIds');

  if facility_types is null then
    raise exception 'unknown_facility';
  elsif (
    select count(*) from public.school where p_values -> 'schoolIds' ? id::text
  ) <> jsonb_array_length(p_values -> 'schoolIds') then
    raise exception 'unknown_school';
  elsif jsonb_typeof(p_values -> 'regionCodes') = 'array' and (
    select count(*) from public.region where p_values -> 'regionCodes' ? code
  ) <> jsonb_array_length(p_values -> 'regionCodes') then
    raise exception 'unknown_region';
  end if;

  -- 기숙사는 학교로, 지역학사는 지역으로만 모집 대상을 적는다.
  if cardinality(facility_types) > 1
    or (facility_types = '{dormitory}' and jsonb_typeof(p_values -> 'regionCodes') = 'array')
    or (facility_types = '{local_hall}' and p_values -> 'schoolIds' <> '[]') then
    raise exception 'audience_mismatch';
  end if;
end
$$;

/**
 * 읽은 글 하나를 저장한다. 검사에 걸린 이유(p_reasons)가 없으면 바로 게시하고,
 * 있으면 기존 공고를 그대로 두고 운영자 확인을 기다린다.
 */
create function public.save_post(p_board_id uuid, p_post jsonb, p_reasons text[])
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  post public.source_post;
  target public.source_post;
  new_values jsonb := p_post -> 'values';
  reasons text[] := p_reasons;
  changes jsonb;
  after_values jsonb;
begin
  perform public.signal_run();
  if not exists (
    select from public.crawl_attempt
    where run_date = public.korean_today() and board_id = p_board_id and status = 'running'
  ) then
    raise exception 'board_not_started';
  end if;
  if jsonb_typeof(new_values) = 'object' then
    perform public.check_post_references(p_board_id, new_values);
  end if;

  -- 같은 모집을 동시에 저장해 공고가 둘로 나뉘지 않도록 한 번에 하나씩 처리한다.
  perform pg_advisory_xact_lock(hashtext('public.save_post'));

  insert into public.source_post (board_id, external_post_id, url, posted_date)
  values (
    p_board_id, p_post ->> 'externalPostId', p_post ->> 'url', (p_post ->> 'postedDate')::date
  )
  on conflict (board_id, external_post_id) do update
  set last_checked_at = now(),
      url = case when source_post.blocked_at is null then excluded.url else source_post.url end,
      posted_date = case
        when source_post.blocked_at is null then coalesce(excluded.posted_date, source_post.posted_date)
        else source_post.posted_date
      end
  returning * into post;

  -- 삭제 요청으로 막았거나 삭제한 공고의 글은 다시 게시하지 않는다.
  if post.blocked_at is not null then
    return jsonb_build_object('result', 'blocked');
  elsif exists (
    select from public.notice where id = post.notice_id and deleted_at is not null
  ) then
    return jsonb_build_object('result', 'deleted');
  end if;

  -- 지난번에 반영한 값과 같으면 확인 시각만 바뀐다.
  if post.analysis -> 'applied' = new_values then
    update public.source_post
    set review_status = 'passed',
        analysis = analysis || jsonb_build_object('read', new_values, 'reasons', '[]'::jsonb)
    where id = post.id and review_status = 'needs_review';
    return jsonb_build_object(
      'result', case when jsonb_typeof(new_values) = 'null' then 'ignored' else 'unchanged' end
    );
  end if;

  if jsonb_typeof(new_values) = 'null' then
    if post.analysis is null then
      update public.source_post
      set analysis = '{"read": null, "values": null, "applied": null}', review_status = 'passed'
      where id = post.id;
      return jsonb_build_object('result', 'ignored');
    end if;
    -- 모집 글이던 것이 아니라고 읽히면 저장한 값을 지우지 않고 운영자에게 맡긴다.
    update public.source_post
    set review_status = 'needs_review',
        analysis = analysis || '{"read": null, "reasons": ["recruitment_missing"]}'
    where id = post.id;
    return '{"result": "needs_review", "reasons": ["recruitment_missing"]}';
  end if;

  post.analysis := coalesce(post.analysis, '{}') || jsonb_build_object(
    'read', new_values,
    'values', new_values,
    'evidence', p_post -> 'evidence',
    -- 이미 공고에 연결된 글은 처음 정한 관계를 유지한다.
    'updatesPostId', case
      when post.notice_id is null then p_post -> 'updatesPostId'
      else post.analysis -> 'updatesPostId'
    end
  );

  if post.notice_id is not null then
    target := post;
  elsif post.analysis ->> 'updatesPostId' is not null then
    select * into target
    from public.source_post
    where board_id = p_board_id and external_post_id = post.analysis ->> 'updatesPostId';
    if target.id is null or target.id = post.id then
      raise exception 'unknown_post';
    elsif target.blocked_at is not null then
      reasons := reasons || 'target_blocked'::text;
    elsif target.notice_id is null then
      reasons := reasons || 'target_not_published'::text;
    end if;
  elsif new_values -> 'schoolIds' = '[]' and exists (
    select from public.facility
    where type = 'dormitory' and new_values -> 'facilityIds' ? id::text
  ) then
    reasons := reasons || 'audience_missing'::text;
  end if;

  if target.notice_id is not null then
    changes := public.get_post_changes(post.analysis);
    after_values := public.get_notice_values(target.notice_id) || changes;
    if after_values ->> 'deadlineDate' < after_values ->> 'applyStartDate' then
      reasons := reasons || 'date_order'::text;
    end if;
    -- 확인했던 값이 사라지면 잘못 읽었을 수 있다. 날짜와 함께 바뀐 시각은 비어도 된다.
    if post.notice_id is not null and exists (
      select from jsonb_each(changes)
      where value in ('null', '[]', 'false')
        and not (key = 'deadlineTime' and changes ->> 'deadlineDate' is not null)
        and not (key = 'applyStartTime' and changes ->> 'applyStartDate' is not null)
    ) then
      reasons := reasons || 'value_removed'::text;
    end if;
  end if;

  reasons := array(select distinct reason from unnest(reasons) as reason order by reason);
  update public.source_post
  set analysis = post.analysis || jsonb_build_object('reasons', to_jsonb(reasons)),
      review_status = case when reasons = '{}' then review_status else 'needs_review' end
  where id = post.id;

  if reasons <> '{}' then
    return jsonb_build_object('result', 'needs_review', 'reasons', to_jsonb(reasons));
  end if;
  return jsonb_build_object('result', public.publish_post(post.id, 'passed'));
end
$$;

/**
 * 운영자가 확인을 마친 원문을 게시한다. Supabase 관리 화면의 SQL 편집기에서 부른다.
 * 값이 틀렸으면 먼저 source_post.analysis의 values를 고친다.
 */
create function public.approve_post(p_post_id uuid)
returns text
language plpgsql
set search_path = ''
as $$
begin
  perform pg_advisory_xact_lock(hashtext('public.save_post'));
  if not exists (
    select from public.source_post
    where id = p_post_id and review_status = 'needs_review' and blocked_at is null
  ) then
    raise exception 'post_not_in_review';
  end if;
  return public.publish_post(p_post_id, 'reviewed');
end
$$;

-- 권한 --------------------------------------------------------------------

revoke all on all functions in schema public from public, anon, authenticated;
grant execute on all functions in schema public to service_role;

-- 09:30부터 밤까지 10분마다 확인한다(UTC 00~14시 = 한국시간 09~23시).
select cron.schedule(
  'detect-stalled-run',
  '*/10 0-14 * * *',
  'select public.detect_stalled_run()'
);
