-- 보관 기간이 지난 기록을 매일 지운다. 기간은 docs/app/MVP/8. DATA.md의 "보관 기간과 백업"을 따른다.

create function public.purge_expired_records()
returns void
language plpgsql
set search_path = ''
as $$
declare
  today date := (now() at time zone 'Asia/Seoul')::date;
  expired_notice_ids uuid[];
  expired_post_ids uuid[];
begin
  -- 수집 기록: 90일. 진행 중인 장애와 그 메일은 남는다.
  delete from public.crawl_attempt where run_date < today - 90;
  delete from public.daily_run where run_date < today - 90;
  delete from public.incident where closed_at < now() - interval '90 days';

  -- 삭제된 공고: 1년. 연결된 기록은 공고와 함께 지워진다.
  select array_agg(id) into expired_notice_ids
  from public.notice
  where deleted_at < now() - interval '1 year';

  with detached as (
    update public.source_post
    set notice_id = null, posted_date = null, analysis = null, review_status = null
    where notice_id = any (expired_notice_ids)
    returning id
  )
  select array_agg(id) into expired_post_ids from detached;

  delete from public.notice where id = any (expired_notice_ids);

  -- 삭제 요청으로 막은 원문은 다시 게시하지 않도록 게시판과 글 ID를 남긴다.
  delete from public.source_post where id = any (expired_post_ids) and blocked_at is null;
end
$$;

revoke all on function public.purge_expired_records() from public, anon, authenticated;
grant execute on function public.purge_expired_records() to service_role;

create extension if not exists pg_cron;

-- 매일 한국시간 04:00(UTC 19:00). 수집이 시작되는 09:00과 겹치지 않는다.
select cron.schedule(
  'purge-expired-records',
  '0 19 * * *',
  'select public.purge_expired_records()'
);
