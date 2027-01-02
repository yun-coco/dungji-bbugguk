# 둥지뻐꾹 백엔드

- 역할
  - 로그인 확인, 데이터 저장, 앱에 주는 서버 기능
  - 지금은 이 컴퓨터 안(로컬)에서만 쓴다. 클라우드 프로젝트는 아직 없다.
- 기준 문서
  - 표·권한·보관 기간: [데이터 설계](../docs/app/MVP/8.%20DATA.md)
  - 구조·오류 응답: [기술 명세](../docs/app/MVP/3.%20TECH_SPEC.md)
  - 시험할 사례: [검증 사례](../docs/app/MVP/9.%20TEST_PLAN.md)
  - 코드 규칙: [저장소 기여 안내](../CONTRIBUTING.md)

## 폴더

| 위치 | 내용 |
| --- | --- |
| `migrations/` | 표, 권한, 지역 목록, DB 함수. 적용한 파일은 고치지 않고 새 파일을 더한다. |
| `functions/api/` | 앱이 부르는 서버 기능 |
| `functions/crawl/` | 수집 작업이 부르는 서버 기능 |
| `functions/_shared/` | 두 기능이 함께 쓰는 요청·응답 처리 |
| `seed.sql` | 로컬과 beta에 넣는 가상 데이터 |
| `reference_data.sql` | 운영에만 넣는 실제 학교·시설·게시판 값 |
| `tests/unit/` | 수집 검사 규칙 시험 |
| `tests/database/` | DB 시험(권한, 보관 기간, 중복 방지, 탈퇴, 수집과 장애, 알림) |
| `tests/api/` | 서버 기능에 실제로 요청하는 시험 |
| `config.jsonc` | 로컬 서버 설정 |

## 실행 방법

- 명령은 `supabase/` 폴더에서 실행한다.

### 준비

| 도구 | 용도 | 설치 |
| --- | --- | --- |
| `supabase` 3.8.0 | 로컬 서버·DB 마이그레이션 | `brew install supabase` |
| Colima, `docker` | 로컬 서버를 담는 가상 환경 | `brew install colima docker` |
| Node.js, pnpm | 검사 도구 실행 | [앱과 같은 버전](../app/README.md#버전) |

- 처음 한 번 `pnpm install`을 실행한다.
- 처음 한 번 `functions/.env.example`을 `functions/.env`로 복사한다. 로컬 시험용 가상 토큰이 들어 있다.
- 로컬 서버를 켜기 전에 `colima start --cpu 4 --memory 6`을 실행한다. 다 쓰면 `colima stop`으로 끈다.

### 스크립트

| 명령 | 설명 |
| --- | --- |
| `pnpm start` | 로컬 서버 켜기. 처음에는 마이그레이션과 가상 데이터도 넣는다. |
| `pnpm stop` | 로컬 서버 끄기 |
| `pnpm reset` | DB를 비우고 마이그레이션과 가상 데이터를 다시 넣기 |
| `pnpm typecheck` | 타입 검사 |
| `pnpm lint` | 문법 검사 |
| `pnpm format` | Prettier로 코드 정리 |
| `pnpm format:check` | Prettier 형식 검사 |
| `pnpm test` | 검사 규칙, DB, 서버 기능 시험. 로컬 서버가 켜져 있어야 한다. |

- Colima에서는 서버 기능 코드를 고쳐도 바로 반영되지 않는다. `docker restart supabase_edge_runtime_dungji-bbugguk`으로 다시 켠다.

## 서버 기능

- 주소: `<서버 주소>/functions/v1/api`
- 모든 요청에 로그인 정보가 필요하다. 계정은 로그인 정보로만 정하고 요청에 적힌 계정은 받지 않는다.

| 요청 | 본문 | 응답 `data` |
| --- | --- | --- |
| `GET /schools` | | 학교 목록 |
| `GET /regions` | | 시·도별 시·군·구 |
| `GET /notices` | | 공고 목록(게시일 최신순) |
| `GET /notices/<공고 ID>` | | `found`와 공고, 또는 `deleted` |
| `GET /member` | | 저장한 학교·연고지역. 가입 전이면 `null` |
| `PUT /member` | `schoolId`, `regionCodes` | 저장한 학교·연고지역 |
| `DELETE /member` | | `null`. 로그인 계정과 기록을 모두 지운다. |
| `PUT /device` | `installationId`, `pushToken`, `permissionGranted` | `null` |
| `DELETE /device` | `installationId` | `null`. 로그아웃한 기기의 연결을 끊는다. |
| `POST /inquiries` | `content` | `null` |

- 응답 모양
  - 성공: `{ "data": ... }`. 값의 모양은 [앱의 타입](../app/src/shared/api/types.ts)과 같다.
    - 공고에는 모집 취소 시각 `cancelledAt`이 더 있다. 앱에 어떻게 보일지는 [미정](../docs/app/MVP/2.%20TASKS.md)이다.
  - 실패: `{ "error": { "code", "message" } }`. `message`는 학생에게 보여 줄 문구다. 목록은 [responses.ts](functions/_shared/responses.ts)에 있다.

## 수집용 서버 기능

- 주소: `<서버 주소>/functions/v1/crawl`
- 부르는 곳: [수집 워커](../worker/README.md)
- 인증: `Authorization: Bearer <CRAWL_TOKEN>`
  - 수집에 필요한 요청만 있어 이 토큰으로는 회원 정보에 닿을 수 없다.
  - 환경변수 `CRAWL_TOKEN`이 비어 있으면 모든 요청을 거절한다.

| 요청 | 본문 | 응답 `data` |
| --- | --- | --- |
| `POST /run` | | 지금 회차와 남은 게시판. 중간에 멈췄으면 이어간다. |
| `GET /regions` | | 시·도별 시·군·구 |
| `POST /boards/<게시판 ID>/start` | | 목록 주소, 시설, 이미 본 글 |
| `POST /boards/<게시판 ID>/posts` | [글 하나](../worker/CRAWL_PROMPT.md#값-채우기) | 아래 저장 결과 |
| `POST /boards/<게시판 ID>/finish` | `status`, `errorType`, `errorMessage` | `null` |
| `POST /rounds/<회차>/finish` | | 다음 회차와 게시판. 다 끝나면 `finished`가 `true` |

| 저장 결과 | 뜻 |
| --- | --- |
| `published`, `merged` | 새 공고로 게시, 같은 모집인 공고에 합침 |
| `changed`, `unchanged` | 바뀐 값을 반영, 확인 시각만 갱신 |
| `needs_review` | 운영자 확인 대기. 이유는 `reasons` |
| `ignored` | 모집 글이 아님 |
| `blocked`, `deleted` | 삭제 요청으로 막은 원문, 삭제한 공고라 저장하지 않음 |

### 운영자 확인

- Supabase 관리 화면의 SQL 편집기에서 처리한다.

| 할 일 | 방법 |
| --- | --- |
| 확인할 글 보기 | `select id, url, analysis from source_post where review_status = 'needs_review';` |
| 값 고치기 | 원문과 다르면 그 줄의 `analysis`에서 `values`를 고친다. |
| 게시하기 | `select approve_post('<원문 id>');` |

## 알림 예약과 발송 함수

- 규칙: [알림 정책](../docs/app/MVP/6.%20NOTIFICATIONS.md)
- 예약
  - 공고가 바뀔 때: `notice_event`에 줄이 들어오면 같은 트랜잭션에서 예약을 만들고 취소한다.
  - 학생이 가입하거나 조건을 바꿀 때: `save_member`가 예약을 새 조건에 맞춘다.
- 발송: [발송 워커](../sender/README.md)가 서버 비밀 키로 아래 함수를 부른다.

| 함수 | 하는 일 |
| --- | --- |
| `prepare_notifications` | 일괄 발송을 열고, 지금 보낼 알림을 정해 기기별 발송 기록을 만든다. |
| `claim_deliveries` | 보내기 직전 조건을 확인하고 시도를 기록한 뒤 보낼 내용을 준다. |
| `record_deliveries` | 기기별 결과를 남긴다. |
| `check_daily_run` | 일괄 발송 10분 뒤 하루 한 번 점검해 경보 메일을 예약한다. |
| `list_admin_emails`, `record_admin_email` | 보낼 관리자 메일을 주고 결과를 남긴다. |
