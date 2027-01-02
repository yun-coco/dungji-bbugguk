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
| `seed.sql` | 로컬과 beta에 넣는 가상 데이터 |
| `tests/database/` | DB 시험(권한, 보관 기간, 중복 방지, 탈퇴) |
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
| `pnpm test` | DB 시험과 서버 기능 시험. 로컬 서버가 켜져 있어야 한다. |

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
  - 실패: `{ "error": { "code", "message" } }`. `message`는 학생에게 보여 줄 문구다. 목록은 [responses.ts](functions/api/responses.ts)에 있다.
