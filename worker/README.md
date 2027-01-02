# 둥지뻐꾹 수집 워커

- 역할: 매일 공식 게시판을 읽어 [수집용 서버 기능](../supabase/README.md#수집용-서버-기능)에 저장을 요청하는 AI 작업
- 상태: 지시문만 있다. 실제 게시판을 매일 수집하는 예약 작업은 아직 만들지 않았다.
- 기준 문서
  - 수집 규칙: [크롤링 정책](../docs/app/MVP/5.%20CRAWLING.md)
  - 수집 대상: [대상 대학과 지역학사](../docs/app/MVP/4.%20SCHOOLS_AND_RESIDENCES.md)

## 구성

| 파일 | 내용 |
| --- | --- |
| [CRAWL_PROMPT.md](CRAWL_PROMPT.md) | AI에게 주는 수집 지시문. 수집 규칙이 바뀌면 함께 고친다. |
| [request.sh](request.sh) | 저장 요청을 보내는 도구. 수집 토큰을 `CRAWL_URL`에만 보낸다. |

## 실행에 필요한 것

| 환경변수 | 값 |
| --- | --- |
| `CRAWL_URL` | `<서버 주소>/functions/v1/crawl` |
| `CRAWL_TOKEN` | 서버 기능에 넣은 값과 같은 수집 토큰. 저장소에 적지 않는다. |

- 이 작업에는 수집 토큰만 준다. Supabase 비밀 키와 학생 로그인 정보는 주지 않는다.
- 예약 작업에는 "`worker/CRAWL_PROMPT.md`를 읽고 그대로 수행해라"라고 적는다.
- 게시판 글에 속아도 토큰이 새지 않게, 토큰을 쓰는 명령은 `worker/request.sh`만 허용한다.
