-- 알림 예약과 발송 워커(sender/)가 부르는 함수. 규칙은 docs/app/MVP/6. NOTIFICATIONS.md를 따른다.
--   예약: 공고가 바뀌거나 학생의 조건이 바뀌면 같은 트랜잭션에서 notification을 고친다.
--   발송: prepare_notifications → claim_deliveries → (워커가 보냄) → record_deliveries

-- 일괄 발송 뒤 점검. 경보가 필요하면 원인을 적고 메일을 예약한다.
alter table public.daily_run
  add column checked_at timestamptz,
  add column alert_cause text,
  add column alert_email_status text check (alert_email_status in ('scheduled', 'sent', 'failed')),
  add constraint daily_run_alert_pair check ((alert_cause is null) = (alert_email_status is null));

create index notification_due_idx on public.notification (scheduled_date) where status = 'scheduled';

create function public.korean_now()
returns timestamp
language sql
stable
set search_path = ''
as $$
  select now() at time zone 'Asia/Seoul';
$$;

/** 오늘 일괄 발송을 이미 했는지 */
create function public.is_batch_sent()
returns boolean
language sql
stable
set search_path = ''
as $$
  select exists (
    select from public.daily_run
    where run_date = public.korean_today() and batch_sent_at is not null
  );
$$;

/** 예약, 발송 기록, 조건 변경, 탈퇴가 겹치지 않게 한 번에 하나씩 처리한다. 트랜잭션이 끝나면 풀린다. */
create function public.lock_notifications()
returns void
language sql
set search_path = ''
as $$
  select pg_advisory_xact_lock(hashtext('public.notification'));
$$;

-- 알림 대상 ----------------------------------------------------------------

/**
 * 공고 하나의 지금 알림 대상. 기숙사는 저장한 학교, 지역학사는 연고지역이나 그 상위 지역으로 찾는다.
 * 모집 지역을 모르는 공고는 연결된 지역이 없어 아무도 나오지 않는다.
 */
create function public.list_notice_targets(p_notice_id uuid, p_user_id uuid default null)
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select member.user_id
  from public.notice_school
  join public.member using (school_id)
  where notice_school.notice_id = p_notice_id
    and (p_user_id is null or member.user_id = p_user_id)
  union
  select member_region.user_id
  from public.member_region
  join public.region on region.code = member_region.region_code
  left join public.region as parent on parent.code = region.parent_code
  join public.notice_region
    on notice_region.region_code in (region.code, region.parent_code, parent.parent_code)
  where notice_region.notice_id = p_notice_id
    and (p_user_id is null or member_region.user_id = p_user_id);
$$;

/** 위와 같은 기준을 공고가 바뀌기 전의 값(get_notice_values 모양)에 적용한다. */
create function public.list_previous_targets(p_values jsonb)
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select user_id from public.member where p_values -> 'schoolIds' ? school_id::text
  union
  select member_region.user_id
  from public.member_region
  join public.region on region.code = member_region.region_code
  left join public.region as parent on parent.code = region.parent_code
  where p_values -> 'regionCodes' ?| array[region.code, region.parent_code, parent.parent_code];
$$;

-- 예약 --------------------------------------------------------------------

/** 공고의 날짜로 정해지는 접수 시작·마감 알림 중 아직 지나지 않은 것 */
create function public.list_schedules(p_notice_id uuid, p_user_id uuid)
returns table (
  user_id uuid,
  notice_id uuid,
  kind text,
  apply_start_date date,
  schedule_version integer,
  deadline_stage text,
  scheduled_date date
)
language sql
stable
set search_path = ''
as $$
  select target.user_id, notice.id, schedule.*
  from public.notice
  cross join lateral (
    select 'apply_start', notice.apply_start_date, null::integer, null, notice.apply_start_date
    union all
    select
      'deadline', null, notice.schedule_version, 'd' || days_left, notice.deadline_date - days_left
    from unnest(array[7, 3, 1, 0]) as days_left
  ) as schedule (kind, apply_start_date, schedule_version, deadline_stage, scheduled_date)
  cross join lateral public.list_notice_targets(notice.id, p_user_id) as target (user_id)
  where (p_notice_id is null or notice.id = p_notice_id)
    and notice.cancelled_at is null
    and notice.deleted_at is null
    and schedule.scheduled_date >= public.korean_today();
$$;

/**
 * 예약을 지금 공고와 학생 조건에 맞춘다. 공고가 바뀌면 p_notice_id, 학생 조건이 바뀌면 p_user_id를 넣는다.
 * 맞지 않는 예약은 취소하고, 다시 맞는 예약은 되돌리고, 없는 예약은 만든다.
 */
create function public.sync_notifications(p_notice_id uuid, p_user_id uuid)
returns void
language plpgsql
set search_path = ''
as $$
declare
  today constant date := public.korean_today();
  batch_sent constant boolean := public.is_batch_sent();
begin
  update public.notification
  set status = 'cancelled'
  where status = 'scheduled'
    and (p_notice_id is null or notice_id = p_notice_id)
    and (p_user_id is null or user_id = p_user_id)
    and case
      when kind in ('apply_start', 'deadline') then not exists (
        select from public.list_schedules(notification.notice_id, notification.user_id) as schedule
        where schedule.kind = notification.kind
          and schedule.scheduled_date = notification.scheduled_date
          and schedule.schedule_version is not distinct from notification.schedule_version
          and schedule.deadline_stage is not distinct from notification.deadline_stage
      )
      else not public.is_current(notification)
    end;

  update public.notification
  set status = 'scheduled', scheduled_date = schedule.scheduled_date
  from public.list_schedules(p_notice_id, p_user_id) as schedule
  where notification.status = 'cancelled'
    and notification.user_id = schedule.user_id
    and notification.notice_id = schedule.notice_id
    and notification.kind = schedule.kind
    and notification.apply_start_date is not distinct from schedule.apply_start_date
    and notification.schedule_version is not distinct from schedule.schedule_version
    and notification.deadline_stage is not distinct from schedule.deadline_stage
    and (schedule.scheduled_date > today or not batch_sent);

  update public.notification
  set status = 'scheduled'
  where status = 'cancelled'
    and kind not in ('apply_start', 'deadline')
    and scheduled_date = today
    and not batch_sent
    and (p_notice_id is null or notice_id = p_notice_id)
    and (p_user_id is null or user_id = p_user_id)
    and public.is_current(notification);

  -- 조건을 바꾸거나 가입한 학생에게 그날 이미 나간 알림은 지난 알림이라 보내지 않는다.
  insert into public.notification
    (user_id, notice_id, kind, apply_start_date, schedule_version, deadline_stage, scheduled_date, status)
  select
    schedule.*,
    case
      when p_user_id is not null and batch_sent and scheduled_date = today then 'skipped'
      else 'scheduled'
    end
  from public.list_schedules(p_notice_id, p_user_id) as schedule
  on conflict do nothing;
end
$$;

/** 예약한 알림이 지금 공고와 학생 조건에도 맞는지. 접수가 끝났으면 신규·접수 시작·마감은 맞지 않는다. */
create function public.is_current(p_notification public.notification)
returns boolean
language sql
stable
set search_path = ''
as $$
  select exists (
    select
    from public.notice
    where notice.id = p_notification.notice_id
      and notice.deleted_at is null
      and (notice.cancelled_at is not null) = (p_notification.kind = 'cancelled')
      and case p_notification.kind
        when 'deadline' then p_notification.schedule_version = notice.schedule_version
        when 'apply_start' then p_notification.apply_start_date = notice.apply_start_date
        else true
      end
      and (
        p_notification.kind not in ('new', 'apply_start', 'deadline')
        or notice.deadline_date is null
        -- 시각을 모르는 마감일은 그날 끝까지로 본다.
        or notice.deadline_date + coalesce(notice.deadline_time, time '24:00') > public.korean_now()
      )
      and exists (
        select from public.list_notice_targets(notice.id, p_notification.user_id)
      )
  );
$$;

/**
 * 정정으로 알릴 변경인지. 모집 상세에 보이는 값만 알린다.
 * 모르던 접수 시작·마감을 알게 된 것은 그 일정 알림이 알려 주므로 뺀다.
 */
create function public.is_notable_correction(p_before jsonb, p_after jsonb)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select exists (
    select from jsonb_object_keys(p_after) as key
    where key in ('title', 'costText', 'facilityIds', 'schoolIds', 'regionCodes', 'cancelled')
      or (
        key in ('applyStartDate', 'applyStartTime', 'deadlineDate', 'deadlineTime')
        and jsonb_typeof(p_before -> key) <> 'null'
      )
  );
$$;

/** 공고가 새로 올라오거나 바뀌면 그 소식을 예약하고 접수 시작·마감 예약을 새 일정에 맞춘다. */
create function public.schedule_notice_event()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  today constant date := public.korean_today();
  current_values jsonb;
begin
  perform public.lock_notifications();
  current_values := public.get_notice_values(new.notice_id);

  -- 모집 대상을 이제야 알게 된 공고처럼, 전에는 대상이 아니던 학생에게는 신규 소식이다.
  insert into public.notification (user_id, notice_id, kind, notice_event_id, scheduled_date)
  select
    target.user_id,
    new.notice_id,
    case when previous.user_id is null then 'new' else new.type end,
    new.id,
    today
  from public.list_notice_targets(new.notice_id) as target (user_id)
  left join public.list_previous_targets(current_values || new.before_value)
    as previous (user_id) using (user_id)
  where case
    when previous.user_id is null then not (current_values ->> 'cancelled')::boolean
    when new.type = 'corrected' then public.is_notable_correction(new.before_value, new.after_value)
    else true
  end;

  perform public.sync_notifications(new.notice_id, null);

  -- 일괄 발송 뒤에 올라온 공고는 신규만 알리고 그날 마감 알림은 건너뛴다. 오늘 마감이면 D-day로 알린다.
  if public.is_batch_sent() then
    update public.notification as deadline
    set status = 'skipped'
    where deadline.notice_id = new.notice_id
      and deadline.kind = 'deadline'
      and deadline.deadline_stage <> 'd0'
      and deadline.scheduled_date = today
      and deadline.status = 'scheduled'
      and exists (
        select from public.notification as news
        where news.user_id = deadline.user_id
          and news.notice_event_id = new.id
          and news.kind = 'new'
      );
  end if;
  return null;
end
$$;

create trigger schedule_notice_event
after insert on public.notice_event
for each row execute function public.schedule_notice_event();

/**
 * 가입을 마치거나 학교·연고지역을 바꾼다. 값이 실제로 바뀔 때만 변경 시각과 알림 예약을 고친다.
 * 지난 신규·변경 소식은 새로 예약하지 않는다.
 */
create or replace function public.save_member(p_user_id uuid, p_school_id uuid, p_region_codes text[])
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  previous_school_id uuid;
  removed_count integer;
  added_count integer;
  failed_constraint text;
begin
  perform public.lock_notifications();

  if exists (
    select from unnest(p_region_codes) as chosen (code)
    left join public.region on region.code = chosen.code and region.level = 'sigungu'
    where region.code is null
  ) then
    raise exception 'unknown_region';
  end if;

  select school_id into previous_school_id from public.member where user_id = p_user_id;

  insert into public.member (user_id, school_id)
  values (p_user_id, p_school_id)
  on conflict (user_id) do update set school_id = excluded.school_id;

  delete from public.member_region
  where user_id = p_user_id and region_code <> all (p_region_codes);
  get diagnostics removed_count = row_count;

  insert into public.member_region (user_id, region_code)
  select distinct p_user_id, chosen.code
  from unnest(p_region_codes) as chosen (code)
  on conflict do nothing;
  get diagnostics added_count = row_count;

  if previous_school_id is distinct from p_school_id or removed_count + added_count > 0 then
    update public.member set conditions_changed_at = now() where user_id = p_user_id;
    perform public.sync_notifications(null, p_user_id);
  end if;

  return public.get_member(p_user_id);
exception
  when foreign_key_violation then
    get stacked diagnostics failed_constraint = constraint_name;
    if failed_constraint = 'member_school_id_fkey' then
      raise exception 'unknown_school';
    elsif failed_constraint = 'member_user_id_fkey' then
      raise exception 'account_not_found';
    end if;
    raise;
end
$$;

/** 탈퇴가 예약·발송과 서로의 기록을 기다리다 멈추지 않도록 순서를 기다린다. */
create function public.wait_before_withdrawal()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  perform public.lock_notifications();
  return null;
end
$$;

create trigger wait_before_withdrawal
before delete on public.member
for each statement execute function public.wait_before_withdrawal();

-- 푸시 발송 -----------------------------------------------------------------

/** 학생이 볼 수 있는 공고이고 예약이 지금 조건에도 맞는지 보내기 직전에 확인한다. */
create function public.is_sendable(p_notification public.notification)
returns boolean
language sql
stable
set search_path = ''
as $$
  select public.is_current(p_notification) and (
    -- 원문이 없거나 삭제 요청으로 막은 원문이 연결된 공고는 앱에서 열리지 않는다.
    select coalesce(bool_and(blocked_at is null), false)
    from public.source_post
    where notice_id = p_notification.notice_id
  );
$$;

create function public.can_receive(p_device public.device)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select p_device.disconnected_at is null
    and p_device.permission_granted
    and p_device.push_token is not null;
$$;

/**
 * 지금 보낼 알림을 정하고 기기별 발송 기록을 만든다. 최종 점검이 끝났으면 하루 한 번 일괄 발송을 연다.
 * 일괄 발송 전에는 오늘이 마감인 새 공고와 오늘로 당겨진 마감만 바로 보낸다.
 * 보내기로 정한 알림은 sent가 되고, 기기마다의 결과는 notification_delivery에 남는다.
 */
create function public.prepare_notifications()
returns void
language plpgsql
set search_path = ''
as $$
declare
  today constant date := public.korean_today();
  batch_sent boolean;
begin
  perform public.lock_notifications();

  update public.daily_run
  set batch_sent_at = now()
  where run_date = today and final_checked_at is not null and batch_sent_at is null;
  batch_sent := public.is_batch_sent();

  -- 날짜가 지난 접수 시작·마감은 건너뛴다. 보내지 못한 신규·변경 소식은 다음 일괄 발송에서 알린다.
  update public.notification
  set status = 'skipped'
  where status = 'scheduled' and scheduled_date < today and kind in ('apply_start', 'deadline');

  with due as (
    select
      notification.id,
      notification.user_id,
      notification.notice_id,
      notification.kind,
      batch_sent or (
        notification.scheduled_date = today
        and notice.deadline_date = today
        and (
          notification.kind = 'shortened'
          or (notification.deadline_stage = 'd0' and exists (
            select from public.notification as news
            where news.user_id = notification.user_id
              and news.notice_id = notification.notice_id
              and news.kind = 'new'
              and news.scheduled_date = today
          ))
        )
      ) as is_ready
    from public.notification
    join public.notice on notice.id = notification.notice_id
    where notification.status = 'scheduled' and notification.scheduled_date <= today
  ),
  -- 지금 보낼 것이 있는 학생·공고만 남긴다.
  opened as (
    select *, bool_or(is_ready) over (partition by user_id, notice_id) as has_ready from due
  ),
  checked as (
    select opened.*, public.is_sendable(notification) as is_valid
    from opened
    join public.notification on notification.id = opened.id
    where opened.has_ready
  ),
  -- 같은 학생·공고의 알림이 겹치는지 본다.
  compared as (
    select
      *,
      coalesce(bool_or(kind in ('extended', 'shortened') and is_ready) filter (where is_valid) over same_notice, false) as has_change,
      coalesce(bool_or(kind = 'deadline' and is_ready) filter (where is_valid) over same_notice, false) as has_deadline,
      coalesce(bool_or(kind = 'new' and is_ready) filter (where is_valid) over same_notice, false) as has_new,
      coalesce(bool_or(kind = 'apply_start') filter (where is_valid) over same_notice, false) as has_start
    from checked
    window same_notice as (partition by user_id, notice_id)
  ),
  decided as (
    select
      *,
      case
        -- 연장·단축 소식에 새 마감일이 있다.
        when kind = 'deadline' and has_change then 'skip'
        when kind = 'new' and has_deadline then 'skip'
        -- 접수 시작은 마감 알림에 합친다. 신규 소식과 같은 날이면 신규만 보낸다.
        when kind = 'apply_start' and has_deadline and not has_change then 'skip'
        when kind = 'apply_start' and has_new and not has_deadline then 'skip'
        when not is_ready then 'wait'
        when not is_valid then 'skip'
        else 'send'
      end as decision
    from compared
  ),
  created as (
    insert into public.notification_delivery (notification_id, device_id)
    select decided.id, device.id
    from decided
    join public.device on device.user_id = decided.user_id
    where decided.decision = 'send' and public.can_receive(device)
    returning notification_id
  )
  update public.notification
  set status = case when notification.id in (select notification_id from created) then 'sent' else 'skipped' end,
      includes_apply_start = decided.decision = 'send' and decided.kind = 'deadline' and decided.has_start,
      scheduled_date = case when decided.decision = 'send' then today else notification.scheduled_date end
  from decided
  where notification.id = decided.id and decided.decision <> 'wait';
end
$$;

/** 기기 하나에 지금 보내도 되는지. 날이 지난 알림은 늦게 보내지 않는다. */
create function public.can_deliver(p_delivery public.notification_delivery)
returns boolean
language sql
stable
set search_path = ''
as $$
  select exists (
    select
    from public.notification
    join public.device on device.id = p_delivery.device_id
    where notification.id = p_delivery.notification_id
      and notification.scheduled_date = public.korean_today()
      and public.can_receive(device)
      and public.is_sendable(notification)
  );
$$;

/**
 * 보낼 기기를 최대 p_limit개 골라 시도를 기록하고 보낼 내용을 준다.
 * 첫 시도가 접수되지 않은 기기는 1분 뒤 한 번만 더 고른다.
 */
create function public.claim_deliveries(p_limit integer)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  -- 응답을 기다리는 시간이자 다시 보내기 전에 쉬는 시간. 워커의 응답 대기 시간보다 길어야 한다.
  patience constant interval := '1 minute';
  messages jsonb;
begin
  perform public.lock_notifications();

  update public.notification_delivery
  set status = 'unknown', error_message = '발송 작업이 결과를 기록하기 전에 멈춤'
  where status = 'pending' and attempt_count > 0 and last_attempt_at <= now() - patience;

  -- 밀린 양이 많아도 이번에 고를 만큼만 검사한다. 보낼 수 없는 것이 나오면 그만큼 다음 것을 본다.
  loop
    update public.notification_delivery as delivery
    set status = 'failed', error_message = '보내기 직전에 기기 연결이나 알림 조건이 바뀜'
    from (
      select notification_id, device_id
      from public.notification_delivery
      where status = 'pending' and attempt_count = 0
      order by notification_id, device_id
      limit p_limit
    ) as upcoming
    where delivery.notification_id = upcoming.notification_id
      and delivery.device_id = upcoming.device_id
      and not public.can_deliver(delivery);
    exit when not found;
  end loop;

  with candidate as (
    select notification_id, device_id
    from public.notification_delivery
    where (status = 'pending' and attempt_count = 0)
      or (
        status in ('failed', 'unknown')
        and attempt_count = 1
        and last_attempt_at <= now() - patience
        and public.can_deliver(notification_delivery)
      )
    order by attempt_count, notification_id, device_id
    limit p_limit
  ),
  claimed as (
    update public.notification_delivery as delivery
    set status = 'pending',
        attempt_count = delivery.attempt_count + 1,
        last_attempt_at = now(),
        error_message = null
    from candidate
    where delivery.notification_id = candidate.notification_id
      and delivery.device_id = candidate.device_id
    returning delivery.*
  )
  select jsonb_agg(
    jsonb_build_object(
      'notificationId', claimed.notification_id,
      'deviceId', claimed.device_id,
      'attempt', claimed.attempt_count,
      'pushToken', device.push_token,
      'kind', notification.kind,
      'deadlineStage', notification.deadline_stage,
      'includesApplyStart', notification.includes_apply_start,
      'noticeId', notice.id,
      'noticeTitle', notice.title,
      'deadlineDate', notice.deadline_date,
      'deadlineTime', to_char(notice.deadline_time, 'HH24:MI'),
      -- 바뀌지 않은 칸은 이벤트에 없으므로 공고의 지금 값을 쓴다.
      'previousDeadlineDate', case
        when event.before_value ? 'deadlineDate' then event.before_value -> 'deadlineDate'
        else to_jsonb(notice.deadline_date)
      end,
      'previousDeadlineTime', case
        when event.before_value ? 'deadlineTime' then event.before_value -> 'deadlineTime'
        else to_jsonb(to_char(notice.deadline_time, 'HH24:MI'))
      end
    )
  )
  into messages
  from claimed
  join public.device on device.id = claimed.device_id
  join public.notification on notification.id = claimed.notification_id
  join public.notice on notice.id = notification.notice_id
  left join public.notice_event as event on event.id = notification.notice_event_id;

  return coalesce(messages, '[]');
end
$$;

/**
 * 발송 결과를 남긴다. status는 sent(접수), failed(실패 응답), unknown(응답 없음) 중 하나다.
 * 다음 시도가 이미 시작됐거나 탈퇴로 지워진 기록은 건드리지 않는다.
 */
create function public.record_deliveries(p_results jsonb)
returns void
language sql
set search_path = ''
as $$
  select public.lock_notifications();

  update public.notification_delivery as delivery
  set status = result.status,
      sent_at = case when result.status = 'sent' then now() end,
      error_message = case when result.status <> 'sent' then result."errorMessage" end
  from jsonb_to_recordset(p_results) as result (
    "notificationId" uuid, "deviceId" uuid, attempt integer, status text, "errorMessage" text
  )
  where delivery.notification_id = result."notificationId"
    and delivery.device_id = result."deviceId"
    and delivery.attempt_count = result.attempt
    and delivery.status = 'pending';
$$;

-- 점검과 관리자 메일 ----------------------------------------------------------

/** 일괄 발송 10분 뒤 하루 한 번, 수집 성공률이 90% 미만이거나 중복 발송이 있으면 메일을 예약한다. */
create function public.check_daily_run()
returns void
language plpgsql
set search_path = ''
as $$
declare
  today constant date := public.korean_today();
  previous_check timestamptz := (
    select coalesce(max(checked_at), '-infinity') from public.daily_run where run_date < today
  );
  board_count integer;
  success_count integer;
  duplicate_count integer;
  cause text;
begin
  perform from public.daily_run
  where run_date = today and checked_at is null and batch_sent_at <= now() - interval '10 minutes'
  for update;
  if not found then
    return;
  end if;

  select count(distinct board_id), count(distinct board_id) filter (where status = 'success')
  into board_count, success_count
  from public.crawl_attempt
  where run_date = today;

  -- 예약의 중복 방지를 지나친 알림을 찾는다. 일정 버전이 달라도 같은 날 같은 마감 알림이면 중복이다.
  select count(*) into duplicate_count
  from (
    select
    from public.notification_delivery as delivery
    join public.notification on notification.id = delivery.notification_id
    where delivery.status = 'sent'
    group by
      delivery.device_id, notification.notice_id, notification.kind, notification.deadline_stage,
      notification.scheduled_date,
      case when notification.kind <> 'new' then notification.notice_event_id end
    having count(*) > 1 and max(delivery.sent_at) > previous_check
  ) as duplicate;

  cause := concat_ws(
    ', ',
    case when success_count * 10 < board_count * 9 then
      format('게시판 수집 성공률 90%% 미만(%s곳 중 %s곳 성공)', board_count, success_count)
    end,
    case when duplicate_count > 0 then format('같은 알림 중복 발송 %s건', duplicate_count) end
  );
  update public.daily_run
  set checked_at = now(),
      alert_cause = nullif(cause, ''),
      alert_email_status = case when cause <> '' then 'scheduled' end
  where run_date = today;
end
$$;

/** 보낼 관리자 메일. 복구 메일은 장애 메일이 나간 뒤에만 준다. */
create function public.list_admin_emails()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce(jsonb_agg(email.fields order by email.priority, email.created_at), '[]')
  from (
    select
      1 as priority,
      incident.opened_at as created_at,
      jsonb_build_object(
        'type', admin_email.kind,
        'id', admin_email.id,
        'boardName', board.operator_name || ' ' || board.name,
        'lastSuccessAt', board.last_success_at,
        'cause', incident.cause,
        'retryCount', incident.retry_count,
        'recoveredAt', incident.closed_at
      ) as fields
    from public.admin_email
    join public.incident on incident.id = admin_email.incident_id
    join public.board on board.id = incident.board_id
    where admin_email.status = 'scheduled'
      and (admin_email.kind = 'failure' or exists (
        select from public.admin_email as failure
        where failure.incident_id = incident.id
          and failure.kind = 'failure'
          and failure.status = 'sent'
      ))
    union all
    select
      2,
      checked_at,
      jsonb_build_object('type', 'alert', 'id', run_date, 'cause', alert_cause)
    from public.daily_run
    where alert_email_status = 'scheduled'
    union all
    select
      3,
      created_at,
      jsonb_build_object('type', 'inquiry', 'id', id, 'content', content, 'createdAt', created_at)
    from public.inquiry
    where email_status = 'scheduled'
  ) as email;
$$;

/** 관리자 메일의 결과를 남긴다. 장애 메일이 실패하면 기다리던 복구 메일도 보내지 않는다. */
create function public.record_admin_email(p_type text, p_id text, p_status text)
returns void
language plpgsql
set search_path = ''
as $$
begin
  case p_type
    when 'inquiry' then
      update public.inquiry
      set email_status = p_status
      where id = p_id::uuid and email_status = 'scheduled';
    when 'alert' then
      update public.daily_run
      set alert_email_status = p_status
      where run_date = p_id::date and alert_email_status = 'scheduled';
    else
      update public.admin_email
      set status = p_status, sent_at = case when p_status = 'sent' then now() end
      where id = p_id::uuid and status = 'scheduled';

      delete from public.admin_email as recovery
      using public.admin_email as failure
      where failure.id = p_id::uuid
        and failure.kind = 'failure'
        and failure.status = 'failed'
        and recovery.incident_id = failure.incident_id
        and recovery.kind = 'recovery';
  end case;
end
$$;

-- 권한 --------------------------------------------------------------------

revoke all on all functions in schema public from public, anon, authenticated;
grant execute on all functions in schema public to service_role;
