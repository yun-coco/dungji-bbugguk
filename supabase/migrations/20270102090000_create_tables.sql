-- 표와 제약은 docs/app/MVP/8. DATA.md를 따른다.

-- 기준 정보 ---------------------------------------------------------------

create table public.school (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  campus_name text not null,
  aliases text[] not null default '{}',
  excluded_terms text[] not null default '{}',
  latitude numeric,
  longitude numeric,
  unique (name, campus_name),
  constraint school_coordinates_pair check ((latitude is null) = (longitude is null))
);

create table public.region (
  code text primary key,
  name text not null,
  level text not null check (level in ('nation', 'sido', 'sigungu')),
  parent_code text references public.region (code),
  constraint region_parent_required check ((level = 'nation') = (parent_code is null))
);

create table public.facility (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('dormitory', 'local_hall')),
  school_id uuid references public.school (id),
  name text not null,
  operator_name text not null,
  address text,
  latitude numeric,
  longitude numeric,
  homepage_url text,
  photo_urls text[] not null default '{}',
  constraint facility_school_by_type check ((type = 'dormitory') = (school_id is not null)),
  constraint facility_coordinates_pair check ((latitude is null) = (longitude is null))
);

create table public.board (
  id uuid primary key default gen_random_uuid(),
  source_type text not null check (source_type in ('official_board')),
  operator_name text not null,
  name text not null,
  list_url text not null unique,
  is_active boolean not null default true,
  last_success_at timestamptz
);

create table public.board_facility (
  board_id uuid not null references public.board (id),
  facility_id uuid not null references public.facility (id),
  primary key (board_id, facility_id)
);

-- 공고 --------------------------------------------------------------------

create table public.notice (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('regular', 'additional', 'rolling')),
  title text not null,
  apply_start_date date,
  apply_start_time time,
  deadline_date date,
  deadline_time time,
  enrollment_statuses text[],
  schedule_version integer not null default 1,
  cost_text text,
  region_status text not null
    check (region_status in ('confirmed', 'unverified', 'not_applicable')),
  published_at timestamptz not null default now(),
  cancelled_at timestamptz,
  deleted_at timestamptz,
  constraint notice_start_time_needs_date
    check (apply_start_time is null or apply_start_date is not null),
  constraint notice_deadline_time_needs_date
    check (deadline_time is null or deadline_date is not null)
);

create table public.source_post (
  id uuid primary key default gen_random_uuid(),
  board_id uuid not null references public.board (id),
  external_post_id text not null,
  notice_id uuid references public.notice (id),
  url text not null,
  posted_date date,
  blocked_at timestamptz,
  analysis jsonb,
  review_status text check (review_status in ('passed', 'needs_review', 'reviewed')),
  discovered_at timestamptz not null default now(),
  last_checked_at timestamptz not null default now(),
  unique (board_id, external_post_id)
);

create index source_post_notice_id_idx on public.source_post (notice_id);

create table public.notice_facility (
  notice_id uuid not null references public.notice (id) on delete cascade,
  facility_id uuid not null references public.facility (id),
  primary key (notice_id, facility_id)
);

create table public.notice_school (
  notice_id uuid not null references public.notice (id) on delete cascade,
  school_id uuid not null references public.school (id),
  source_post_id uuid not null references public.source_post (id),
  evidence_text text,
  primary key (notice_id, school_id)
);

create table public.notice_region (
  notice_id uuid not null references public.notice (id) on delete cascade,
  region_code text not null references public.region (code),
  source_post_id uuid not null references public.source_post (id),
  evidence_text text,
  primary key (notice_id, region_code)
);

create table public.notice_event (
  id uuid primary key default gen_random_uuid(),
  notice_id uuid not null references public.notice (id) on delete cascade,
  type text not null check (type in ('new', 'extended', 'shortened', 'cancelled', 'corrected')),
  before_value jsonb,
  after_value jsonb,
  source_post_id uuid references public.source_post (id),
  detected_at timestamptz not null default now(),
  published_at timestamptz not null default now()
);

create index notice_event_notice_id_idx on public.notice_event (notice_id);

-- 사용자 ------------------------------------------------------------------
-- 로그인 계정을 지우면 아래 기록이 모두 함께 지워진다.

create table public.member (
  user_id uuid primary key references auth.users (id) on delete cascade,
  school_id uuid not null references public.school (id),
  conditions_changed_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table public.member_region (
  user_id uuid not null references public.member (user_id) on delete cascade,
  region_code text not null references public.region (code),
  primary key (user_id, region_code)
);

create table public.device (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.member (user_id) on delete cascade,
  installation_id text not null,
  push_token text,
  permission_granted boolean not null,
  disconnected_at timestamptz,
  unique (user_id, installation_id),
  constraint device_disconnected_without_token check (disconnected_at is null or push_token is null)
);

-- 연결 중인 기기끼리는 발송 토큰이 겹치지 않는다.
create unique index device_connected_push_token_key
  on public.device (push_token)
  where disconnected_at is null;

create table public.inquiry (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.member (user_id) on delete cascade,
  content text not null check (content ~ '\S' and char_length(content) <= 1000),
  created_at timestamptz not null default now(),
  email_status text not null default 'scheduled'
    check (email_status in ('scheduled', 'sent', 'failed'))
);

create index inquiry_user_id_idx on public.inquiry (user_id);

-- 알림 --------------------------------------------------------------------

create table public.notification (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.member (user_id) on delete cascade,
  notice_id uuid references public.notice (id) on delete cascade,
  kind text not null check (
    kind in ('new', 'extended', 'shortened', 'cancelled', 'corrected', 'apply_start', 'deadline')
  ),
  notice_event_id uuid references public.notice_event (id) on delete cascade,
  apply_start_date date,
  schedule_version integer,
  deadline_stage text check (deadline_stage in ('d7', 'd3', 'd1', 'd0')),
  includes_apply_start boolean not null default false,
  scheduled_date date not null,
  status text not null default 'scheduled'
    check (status in ('scheduled', 'sent', 'cancelled', 'skipped')),
  created_at timestamptz not null default now(),
  -- 첫 출시의 알림은 모두 공고 하나에 속한다. 묶음 알림을 추가할 때 조건을 넓힌다.
  constraint notification_notice_required check (notice_id is not null),
  constraint notification_kind_fields check (
    case kind
      when 'apply_start' then apply_start_date is not null
      when 'deadline' then schedule_version is not null and deadline_stage is not null
      else notice_event_id is not null
    end
  )
);

-- 같은 알림을 두 번 예약하지 못하게 유형마다 막는다.
create unique index notification_event_key
  on public.notification (user_id, notice_id, notice_event_id)
  where kind in ('new', 'extended', 'shortened', 'cancelled', 'corrected');
create unique index notification_apply_start_key
  on public.notification (user_id, notice_id, apply_start_date)
  where kind = 'apply_start';
create unique index notification_deadline_key
  on public.notification (user_id, notice_id, schedule_version, deadline_stage)
  where kind = 'deadline';
create index notification_notice_id_idx on public.notification (notice_id);

create table public.notification_delivery (
  notification_id uuid not null references public.notification (id) on delete cascade,
  device_id uuid not null references public.device (id) on delete cascade,
  status text not null default 'pending'
    check (status in ('pending', 'sent', 'failed', 'unknown')),
  attempt_count integer not null default 0,
  last_attempt_at timestamptz,
  sent_at timestamptz,
  error_message text,
  primary key (notification_id, device_id)
);

create index notification_delivery_device_id_idx on public.notification_delivery (device_id);

-- 수집 운영 ---------------------------------------------------------------

create table public.daily_run (
  run_date date primary key,
  final_checked_at timestamptz,
  batch_sent_at timestamptz
);

create table public.crawl_attempt (
  id uuid primary key default gen_random_uuid(),
  run_date date not null references public.daily_run (run_date),
  board_id uuid not null references public.board (id),
  attempt_no integer not null check (attempt_no between 0 and 2),
  status text not null check (status in ('running', 'success', 'failed', 'missing')),
  started_at timestamptz,
  finished_at timestamptz,
  error_type text check (
    error_type in ('connection', 'timeout', 'login_expired', 'structure_changed', 'not_run')
  ),
  error_message text,
  unique (run_date, board_id, attempt_no)
);

create table public.incident (
  id uuid primary key default gen_random_uuid(),
  board_id uuid not null references public.board (id),
  cause text not null,
  retry_count integer not null,
  opened_at timestamptz not null default now(),
  closed_at timestamptz
);

-- 게시판마다 진행 중인 장애는 하나다.
create unique index incident_open_board_key on public.incident (board_id) where closed_at is null;

create table public.admin_email (
  id uuid primary key default gen_random_uuid(),
  incident_id uuid not null references public.incident (id) on delete cascade,
  kind text not null check (kind in ('failure', 'recovery')),
  status text not null default 'scheduled' check (status in ('scheduled', 'sent', 'failed')),
  sent_at timestamptz,
  unique (incident_id, kind)
);

-- 권한 --------------------------------------------------------------------
-- 모든 표에 RLS를 켜고 허용 정책을 두지 않는다. 앱이 쓰는 역할에서는 표 권한도 뺀다.

do $$
declare
  table_name text;
begin
  for table_name in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', table_name);
  end loop;
end
$$;

revoke all on all tables in schema public from public, anon, authenticated;
grant select, insert, update, delete on all tables in schema public to service_role;
