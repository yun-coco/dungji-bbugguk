-- 서버 기능(functions/api)이 부르는 함수. 앱에 주는 값의 모양은 app/src/shared/api/types.ts와 같다.
-- 받아들일 수 없는 요청은 이유를 message에 담은 예외(P0001)로 알린다.

-- 조회 --------------------------------------------------------------------

/** 시·도 이름을 "전남"처럼 줄인다. */
create function public.short_region_name(p_name text)
returns text
language sql
immutable
set search_path = ''
as $$
  select regexp_replace(
    regexp_replace(p_name, '(통합특별시|특별자치시|특별자치도|특별시|광역시|도)$', ''),
    '^([충전경])[청라상]([남북])$',
    '\1\2'
  );
$$;

/** 지역 하나. 시·도가 없는 세종은 자기 코드를 시·도 코드로 쓴다. */
create function public.region_json(p_code text)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'code', region.code,
    'label', case
      when parent.level = 'sido' then public.short_region_name(parent.name) || ' ' || region.name
      else public.short_region_name(region.name)
    end,
    'level', region.level,
    'sidoCode', case when parent.level = 'sido' then parent.code else region.code end
  )
  from public.region
  left join public.region as parent on parent.code = region.parent_code
  where region.code = p_code;
$$;

create function public.school_json(p_school public.school)
returns jsonb
language sql
immutable
set search_path = ''
as $$
  select jsonb_build_object(
    'id', p_school.id,
    'name', p_school.name,
    'coordinates', case
      when p_school.latitude is not null then
        jsonb_build_object('latitude', p_school.latitude, 'longitude', p_school.longitude)
    end
  );
$$;

create function public.list_schools()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce(jsonb_agg(public.school_json(school) order by school.name collate "C"), '[]')
  from public.school;
$$;

/** 시·도와 그 안의 시·군·구. 세종은 자기 하나만 담은 묶음이 된다. */
create function public.list_region_groups()
returns jsonb
language sql
stable
set search_path = ''
as $$
  with groups as (
    select
      coalesce(parent.code, region.code) as code,
      coalesce(parent.name, region.name) as name,
      jsonb_agg(
        public.region_json(region.code) - 'level'
        -- 시와 구를 먼저, 군을 나중에 가나다순으로
        order by right(region.name, 1) = '군', region.name collate "C"
      ) as regions
    from public.region
    left join public.region as parent
      on parent.code = region.parent_code and parent.level = 'sido'
    where region.level = 'sigungu'
    group by 1, 2
  )
  select coalesce(
    jsonb_agg(
      jsonb_build_object('code', code, 'name', name, 'regions', regions)
      order by name collate "C"
    ),
    '[]'
  )
  from groups;
$$;

/**
 * 앱에 보이는 공고를 게시일 최신순으로 준다. p_notice_id를 넣으면 그 공고만 준다.
 * 삭제된 공고와, 삭제 요청으로 막은 원문이 하나라도 연결된 공고는 빠진다.
 */
create function public.get_notices(p_notice_id uuid default null)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'id', notice.id,
        'title', notice.title,
        'applyStartDate', notice.apply_start_date,
        'applyStartTime', to_char(notice.apply_start_time, 'HH24:MI'),
        'deadlineDate', notice.deadline_date,
        'deadlineTime', to_char(notice.deadline_time, 'HH24:MI'),
        'costText', notice.cost_text,
        'facilities', facilities.items,
        'schools', schools.items,
        'regionStatus', notice.region_status,
        'recruitRegions', regions.items,
        'postedDate', listing.posted_date,
        'sourceUrl', source.urls[1],
        'lastCheckedAt', source.last_checked_at,
        'cancelledAt', notice.cancelled_at
      )
      order by listing.posted_date desc, notice.published_at desc, notice.id
    ),
    '[]'
  )
  from public.notice
  cross join lateral (
    select
      min(source_post.posted_date) as posted_date,
      max(source_post.last_checked_at) as last_checked_at,
      -- 원문이 여러 건이면 가장 먼저 올라온 글로 보낸다.
      array_agg(
        source_post.url order by source_post.posted_date nulls last, source_post.discovered_at
      ) as urls,
      bool_or(source_post.blocked_at is not null) as is_blocked
    from public.source_post
    where source_post.notice_id = notice.id
    having count(*) > 0
  ) as source
  cross join lateral (
    -- 원문의 게시일을 모르면 앱에 올린 날로 대신한다.
    select coalesce(
      source.posted_date,
      (notice.published_at at time zone 'Asia/Seoul')::date
    ) as posted_date
  ) as listing
  cross join lateral (
    select coalesce(
      jsonb_agg(
        jsonb_build_object(
          'id', facility.id,
          'type', facility.type,
          'name', facility.name,
          'schoolId', facility.school_id,
          'addressLabel', facility.address,
          'coordinates', case
            when facility.latitude is not null then
              jsonb_build_object('latitude', facility.latitude, 'longitude', facility.longitude)
          end,
          'homepageUrl', facility.homepage_url,
          'photoUrls', facility.photo_urls
        )
        order by facility.name collate "C"
      ),
      '[]'
    ) as items
    from public.notice_facility
    join public.facility on facility.id = notice_facility.facility_id
    where notice_facility.notice_id = notice.id
  ) as facilities
  cross join lateral (
    select coalesce(
      jsonb_agg(
        jsonb_build_object('id', school.id, 'name', school.name) order by school.name collate "C"
      ),
      '[]'
    ) as items
    from public.notice_school
    join public.school on school.id = notice_school.school_id
    where notice_school.notice_id = notice.id
  ) as schools
  cross join lateral (
    select coalesce(
      jsonb_agg(
        public.region_json(notice_region.region_code) - 'sidoCode'
        order by notice_region.region_code
      ),
      '[]'
    ) as items
    from public.notice_region
    where notice_region.notice_id = notice.id
  ) as regions
  where notice.deleted_at is null
    and not source.is_blocked
    and (p_notice_id is null or notice.id = p_notice_id);
$$;

/** 저장한 학교와 연고지역. 가입을 마치지 않았으면 null이다. */
create function public.get_member(p_user_id uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'school', public.school_json(school),
    'regions', (
      select coalesce(
        jsonb_agg(
          public.region_json(member_region.region_code) - 'level' order by member_region.region_code
        ),
        '[]'
      )
      from public.member_region
      where member_region.user_id = member.user_id
    )
  )
  from public.member
  join public.school on school.id = member.school_id
  where member.user_id = p_user_id;
$$;

-- 저장 --------------------------------------------------------------------

/** 가입을 마치거나 학교·연고지역을 바꾼다. 값이 실제로 바뀔 때만 변경 시각을 고친다. */
create function public.save_member(p_user_id uuid, p_school_id uuid, p_region_codes text[])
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
  if exists (
    select from unnest(p_region_codes) as chosen (code)
    left join public.region on region.code = chosen.code and region.level = 'sigungu'
    where region.code is null
  ) then
    raise exception 'unknown_region';
  end if;

  -- 같은 계정의 저장이 겹치면 먼저 온 것이 끝날 때까지 기다린다.
  select school_id into previous_school_id
  from public.member
  where user_id = p_user_id
  for update;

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

/** 로그인한 기기를 등록하거나 알림 상태를 고친다. */
create function public.save_device(
  p_user_id uuid,
  p_installation_id text,
  p_push_token text,
  p_permission_granted boolean
)
returns void
language plpgsql
set search_path = ''
as $$
begin
  -- 토큰은 휴대폰 하나를 가리킨다. 같은 휴대폰에서 계정을 바꾸면 이전 계정의 연결을 끊는다.
  update public.device
  set disconnected_at = now(), push_token = null
  where push_token = p_push_token
    and (user_id, installation_id) <> (p_user_id, p_installation_id);

  insert into public.device (user_id, installation_id, push_token, permission_granted)
  values (p_user_id, p_installation_id, p_push_token, p_permission_granted)
  on conflict (user_id, installation_id) do update
  set push_token = excluded.push_token,
      permission_granted = excluded.permission_granted,
      disconnected_at = null;
exception
  when foreign_key_violation then
    raise exception 'signup_required';
end
$$;

/** 로그아웃한 기기의 연결을 끊는다. */
create function public.disconnect_device(p_user_id uuid, p_installation_id text)
returns void
language plpgsql
set search_path = ''
as $$
begin
  update public.device
  set disconnected_at = coalesce(disconnected_at, now()), push_token = null
  where user_id = p_user_id and installation_id = p_installation_id;

  if not found then
    raise exception 'device_not_found';
  end if;
end
$$;

/** 제안·문의를 저장한다. 관리자 메일은 예약 상태로 남긴다. */
create function public.create_inquiry(p_user_id uuid, p_content text)
returns void
language plpgsql
set search_path = ''
as $$
begin
  insert into public.inquiry (user_id, content) values (p_user_id, p_content);
exception
  when foreign_key_violation then
    raise exception 'signup_required';
end
$$;

-- 권한 --------------------------------------------------------------------
-- 함수는 만들면 누구나 부를 수 있으므로 서버만 부르게 바꾼다.

revoke all on all functions in schema public from public, anon, authenticated;
grant execute on all functions in schema public to service_role;
