-- 로컬과 beta에서 쓰는 가상 데이터. 학교·시설·공고는 모두 지어낸 것이다.
-- 날짜는 넣는 날을 기준으로 계산해 언제 넣어도 모든 모집 상태가 보인다.

insert into public.school (id, name, campus_name, aliases, excluded_terms, latitude, longitude)
values
  ('00000000-0000-4000-8000-000000000101', '가온대학교', '서울캠퍼스', '{가온대}', '{세종}', 37.589, 127.005),
  ('00000000-0000-4000-8000-000000000102', '누리대학교', '서울캠퍼스', '{누리대}', '{}', 37.561, 126.94),
  -- 공고와 좌표가 없는 학교
  ('00000000-0000-4000-8000-000000000103', '다온대학교', '서울캠퍼스', '{다온대}', '{}', null, null);

insert into public.facility
  (id, type, school_id, name, operator_name, address, latitude, longitude, homepage_url)
values
  ('00000000-0000-4000-8000-000000000201', 'dormitory', '00000000-0000-4000-8000-000000000101', '가온대 기숙사', '가온대학교', '서울 성북구', 37.604, 127.018, 'https://dorm.example.ac.kr'),
  ('00000000-0000-4000-8000-000000000202', 'dormitory', '00000000-0000-4000-8000-000000000102', '누리대 기숙사', '누리대학교', '서울 마포구', 37.566, 126.955, 'https://dorm.example.ac.kr'),
  ('00000000-0000-4000-8000-000000000203', 'local_hall', null, '나래학사', '나래장학회', '서울 동대문구', 37.586, 127.06, 'https://dorm.example.ac.kr'),
  ('00000000-0000-4000-8000-000000000204', 'local_hall', null, '다솜학사', '다솜장학회', null, null, null, null),
  ('00000000-0000-4000-8000-000000000205', 'local_hall', null, '라온학사', '라온장학회', '서울 종로구', 37.578, 126.975, 'https://dorm.example.ac.kr');

insert into public.board (id, source_type, operator_name, name, list_url)
values
  ('00000000-0000-4000-8000-000000000301', 'official_board', '가온대학교', '공지사항', 'https://gaon.example.ac.kr/notices'),
  ('00000000-0000-4000-8000-000000000302', 'official_board', '누리대학교', '공지사항', 'https://nuri.example.ac.kr/notices'),
  ('00000000-0000-4000-8000-000000000303', 'official_board', '나래장학회', '선발 공고', 'https://narae.example.or.kr/notices'),
  ('00000000-0000-4000-8000-000000000304', 'official_board', '다솜장학회', '선발 공고', 'https://dasom.example.or.kr/notices'),
  ('00000000-0000-4000-8000-000000000305', 'official_board', '라온장학회', '선발 공고', 'https://raon.example.or.kr/notices');

-- 게시판 30n은 시설 20n을 안내한다.
insert into public.board_facility (board_id, facility_id)
select board.id, facility.id
from public.board
join public.facility on right(facility.id::text, 2) = right(board.id::text, 2);

-- 공고와 원문을 한 줄에 적고 나눠 넣는다. 날짜 칸은 오늘에서 며칠 떨어졌는지다.
create temporary table seed_notice (
  no integer,
  board_no integer,
  type text,
  title text,
  start_offset integer,
  deadline_offset integer,
  deadline_time time,
  cost_text text,
  region_status text,
  posted_offset integer,
  region_codes text[]
);

insert into seed_notice
values
  (401, 301, 'additional', '가온대학교 기숙사 추가모집', -4, 3, null, '월 28만 원', 'not_applicable', -4, '{}'),
  (402, 301, 'regular', '가온대학교 기숙사 정기모집', -40, -30, null, '월 28만 원', 'not_applicable', -42, '{}'),
  (403, 302, 'regular', '누리대학교 기숙사 정기모집', -2, 0, null, '학기 120만 원', 'not_applicable', -3, '{}'),
  (404, 303, 'regular', '나래학사 정기모집', 8, 19, '18:00', '월 18만 원', 'confirmed', -6, '{1200000000}'),
  (405, 303, 'rolling', '나래학사 빈자리 수시모집', -7, 7, null, '월 18만 원', 'confirmed', -7, '{1200000000,5111000000}'),
  (406, 304, 'rolling', '다솜학사 수시모집', -8, null, null, null, 'unverified', -8, '{}'),
  (407, 305, 'regular', '라온학사 정기모집', -27, -16, null, '월 22만 원', 'confirmed', -27, '{nation}');

create temporary table seed_row as
select
  seed_notice.*,
  ('00000000-0000-4000-8000-000000000' || no)::uuid as notice_id,
  ('00000000-0000-4000-8000-000000001' || no)::uuid as post_id,
  ('00000000-0000-4000-8000-000000000' || board_no)::uuid as board_id,
  (now() at time zone 'Asia/Seoul')::date as today
from seed_notice;

insert into public.notice
  (id, type, title, apply_start_date, deadline_date, deadline_time, cost_text, region_status, published_at)
select
  notice_id, type, title, today + start_offset, today + deadline_offset, deadline_time, cost_text,
  region_status, now() + make_interval(days => posted_offset)
from seed_row;

insert into public.source_post
  (id, board_id, external_post_id, notice_id, url, posted_date, review_status)
select
  post_id, board_id, no::text, notice_id, board.list_url || '/' || no, today + posted_offset, 'passed'
from seed_row
join public.board on board.id = board_id;

insert into public.notice_facility (notice_id, facility_id)
select notice_id, facility_id
from seed_row
join public.board_facility using (board_id);

insert into public.notice_school (notice_id, school_id, source_post_id)
select notice_id, facility.school_id, post_id
from seed_row
join public.board_facility using (board_id)
join public.facility on facility.id = facility_id
where facility.type = 'dormitory';

insert into public.notice_region (notice_id, region_code, source_post_id)
select notice_id, unnest(region_codes), post_id
from seed_row;

drop table seed_row, seed_notice;
