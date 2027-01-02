-- 로그인 계정에는 이메일만 남긴다. 인증 서비스가 함께 저장하는 이름·프로필 사진은 저장하기 직전에 뺀다.
-- 새 항목이 생겨도 남지 않도록 로그인에 필요한 항목만 통과시킨다.
-- 인증 서비스의 활동 기록은 탈퇴해도 남으므로 누구의 것인지 알 수 있는 값을 처음부터 적지 않는다.

/** 로그인에 필요한 항목만 남긴다. */
create function public.keep_login_fields(p_data jsonb)
returns jsonb
language sql
immutable
set search_path = ''
as $$
  select coalesce(jsonb_object_agg(field.key, field.value), '{}')
  from jsonb_each(p_data) as field
  where field.key in ('sub', 'iss', 'provider_id', 'email', 'email_verified', 'phone_verified');
$$;

create function public.remove_user_profile()
returns trigger
language plpgsql
-- 인증 서비스의 역할로 실행되므로 이 함수의 주인 권한으로 위 함수를 부른다.
security definer
set search_path = ''
as $$
begin
  new.raw_user_meta_data = public.keep_login_fields(new.raw_user_meta_data);
  return new;
end
$$;

create function public.remove_identity_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.identity_data = public.keep_login_fields(new.identity_data);
  return new;
end
$$;

create function public.anonymize_auth_log()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.payload = json_build_object(
    'action', new.payload ->> 'action',
    'log_type', new.payload ->> 'log_type'
  );
  new.ip_address = '';
  return new;
end
$$;

create trigger remove_user_profile
before insert or update on auth.users
for each row execute function public.remove_user_profile();

create trigger remove_identity_profile
before insert or update on auth.identities
for each row execute function public.remove_identity_profile();

create trigger anonymize_auth_log
before insert or update on auth.audit_log_entries
for each row execute function public.anonymize_auth_log();

revoke all on function
  public.keep_login_fields(jsonb),
  public.remove_user_profile(),
  public.remove_identity_profile(),
  public.anonymize_auth_log()
from public, anon, authenticated;
