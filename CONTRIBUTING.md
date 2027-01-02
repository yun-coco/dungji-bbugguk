# 기여 안내

- 저장소 전체에 적용하는 개발 규칙
- 영역별 규칙: [둥지뻐꾹](app/CONTRIBUTING.md)

## 폴더 구조

| 폴더 | 내용 |
| --- | --- |
| `src/` | 랜딩 페이지 |
| `app/` | 둥지뻐꾹 앱 |
| `supabase/` | 백엔드 |
| `worker/` | 수집 워커 |
| `sender/` | 발송 워커 |

- 저장소 하나를 쓰고, 각 영역은 따로 배포한다.

## 코드 규칙

- 도구
  - TypeScript strict, ESLint, Prettier
- 이름
  - 변수: camelCase
  - DB 이름: snake_case
- 작성
  - 함수에는 JSDoc을 붙인다.
  - `console.log` 대신 로깅 라이브러리를 쓴다.
- 오류 처리
  - 오류는 삼키지 않고 기록한다.
  - 학생에게 영향이 있으면 안내한다.

## 브랜치와 합치기

- 브랜치
  - 작업 브랜치: `feat/*`, `fix/*`, `chore/*`
  - `dev`: 통합, `main`: 배포
- 순서
  1. 작업 브랜치에서 `dev`로 PR(Pull Request, 합치기 요청)
  2. 자동 검사 통과
  3. 사용자 승인 후 합치기
  4. `dev`에서 `main`으로 배포

## 커밋

- Conventional Commits 형식의 한국어로 쓴다.

## 자동 검사

- 항목: 타입, 린트, 포맷, 테스트, 빌드
- 범위
  - 바뀐 폴더의 것만 실행한다.
  - 공용 코드가 바뀌면 전체를 실행한다.
- [CI](.github/workflows/ci.yml) 구성
  - 실행 시점: 모든 PR, `dev`·`main` push

| 검사 | 실행 조건 |
| --- | --- |
| `Landing` | `app/`, `supabase/`, `worker/`, `sender/`, `*.md`를 뺀 파일이 바뀔 때 |
| `App` | `app/`의 `*.md`가 아닌 파일이 바뀔 때 |
| `Backend` | `supabase/`, `worker/`, `sender/`의 `*.md`가 아닌 파일이나 앱의 서버 응답 타입(`app/src/shared/api/types.ts`)이 바뀔 때 |
| 모두 | 공용 설정(CI, `.nvmrc`, `.prettierrc.json`)이 바뀌거나 `main` 대상일 때 |
| `Verify` | 항상. 위 결과를 모으며 합치기에 필요한 검사다. |
