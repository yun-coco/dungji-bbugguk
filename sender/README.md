# 둥지뻐꾹 발송 워커

- 역할: 학생 푸시와 관리자 메일을 보내고 결과를 DB(Database, 데이터베이스)에 남기는 작업
- 상태
  - 실제로 보내지 않는 가짜 발송기만 있다. Expo·Resend 발송기는 계정을 만든 뒤 더한다.
  - 둘 곳은 AWS Lightsail이며 아직 배포하지 않았다.
- 기준 문서
  - 대상·시각·겹침·재시도: [알림 정책](../docs/app/MVP/6.%20NOTIFICATIONS.md)
  - 관리자 메일 내용: [수집 장애 대응](../docs/app/MVP/5.%20CRAWLING.md#수집-장애-대응)
  - 시험할 사례: [검증 사례](../docs/app/MVP/9.%20TEST_PLAN.md)

## 하는 일

- 30초마다 [DB 함수](../supabase/README.md#알림-예약과-발송-함수)에 보낼 것을 묻고 보낸다.
  - 누구에게 무엇을 보낼지는 모두 DB가 정한다. 워커는 문구를 만들고 보내기만 한다.
- 워커가 중간에 꺼져도 시도 기록이 DB에 남아, 다시 켜면 이어서 보낸다.

## 구성

| 파일 | 내용 |
| --- | --- |
| `src/main.ts` | 설정을 읽고 30초마다 실행 |
| `src/runOnce.ts` | 한 번 도는 일(푸시, 점검, 메일) |
| `src/database.ts` | DB 함수 호출 |
| `src/pushText.ts`, `src/emailText.ts` | 푸시와 메일 문구 |
| `src/senders.ts` | 발송기가 지킬 모양. 실제 발송기도 이 모양으로 만든다. |
| `src/fakeSenders.ts` | 가짜 발송기 |

## 실행 방법

- 명령은 `sender/` 폴더에서 실행한다.
- 준비
  - [로컬 서버](../supabase/README.md#실행-방법)를 켠다.
  - 처음 한 번 `pnpm install`을 실행하고 `.env.example`을 `.env`로 복사해 값을 채운다.

| 명령 | 설명 |
| --- | --- |
| `pnpm start` | 워커 켜기 |
| `pnpm typecheck`, `pnpm lint`, `pnpm format:check` | 타입, 문법, 형식 검사 |
| `pnpm test` | 로컬 서버와 가짜 발송기로 시험. 로컬 서버의 수집·장애 기록을 비운다. |

| 환경변수 | 값 |
| --- | --- |
| `SUPABASE_URL` | 서버 주소 |
| `SUPABASE_SECRET_KEY` | 서버 비밀 키. 저장소에 적지 않는다. |
| `SENDER` | 발송기. `fake`는 DB에 보냈다고 기록하므로 로컬 서버에서만 켜진다. |

- 서버에서는 `node_modules/deno/deno`를 직접 실행한다. `pnpm start`로 켜면 끄라는 신호가 워커에 닿지 않아, 하던 발송을 마무리하지 못한다.
