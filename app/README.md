# 둥지뻐꾹

- 앱 소개
  - 대학생이 기숙사·학사 모집을 지도와 게시판에서 찾고 푸시 알림을 받는다.

## 문서 안내

| 문서 | 읽어야 하는 때 |
| --- | --- |
| [앱 제품 정책과 첫 출시 범위](../docs/app/MVP/1.%20PRD.md) | 앱 작업을 처음 시작할 때, 기능 범위나 성공 지표를 확인할 때 |
| [둥지뻐꾹 MVP 기술 명세](../docs/app/MVP/3.%20TECH_SPEC.md) | 코드를 만들거나 고치기 전, 배포·환경·외부 서비스를 다룰 때 |
| [앱 디자인 값](../docs/design/DESIGN_SYSTEM.md#둥지뻐꾹-mvp-앱) | 화면을 만들거나 고치기 전, 색·글자·간격·공통 컴포넌트를 쓸 때 |
| [크롤링 정책](../docs/app/MVP/5.%20CRAWLING.md) | 수집 대상·일정·공고 처리를 다룰 때, 수집 실패를 처리하거나 장애 메일을 만들 때 |
| [알림 정책](../docs/app/MVP/6.%20NOTIFICATIONS.md) | 알림 대상·발송 시점·중복 방지를 다룰 때 |
| [검증 사례](../docs/app/MVP/9.%20TEST_PLAN.md) | 테스트를 작성하거나 기능 완료를 확인할 때 |
| [분석 이벤트](../docs/app/MVP/10.%20ANALYTICS.md) | 화면에 행동 기록을 넣거나 지표를 확인할 때 |
| [작업 규칙](AGENTS.md) | 앱·관리자·수집 작업이나 `docs/app` 문서를 고치기 전 |
| [백엔드 안내](../supabase/README.md) | DB나 서버 기능을 고치거나 로컬 서버를 켤 때 |
| [발송 워커 안내](../sender/README.md) | 푸시나 관리자 메일을 보내는 코드를 고칠 때 |
| [앱 기여 안내](CONTRIBUTING.md) | 앱 폴더에 코드를 추가할 때 |
| [저장소 기여 안내](../CONTRIBUTING.md) | 코드 작성·커밋·PR 전 |
| [저장소 공통 안내](../README.md) | 저장소 전체 구성과 공통 규칙을 찾을 때 |

## 실행 방법

- 명령은 `app/` 폴더에서 실행한다.
- 의존성은 루트(랜딩)와 따로 설치한다.

### 버전

| 도구 | 버전 | 고정 위치 |
| --- | --- | --- |
| Node.js | 26.13.1 | 루트 `.nvmrc`, `package.json` `engines.node` |
| pnpm | 12.23.0 | `package.json` `packageManager` |
| Expo SDK | 58 | `package.json` `expo` |
| ESLint | 9 | `package.json` `eslint`. `eslint-config-expo` 58이 쓰는 플러그인이 10을 지원하지 않는다. |

### 스크립트

| 명령 | 설명 |
| --- | --- |
| `pnpm install` | 의존성 설치 |
| `pnpm start` | 개발 서버 실행 |
| `pnpm android` | 개발 서버를 켜고 Android 에뮬레이터에서 열기 |
| `pnpm typecheck` | TypeScript 타입 검사 |
| `pnpm lint` | ESLint 검사(경고도 실패) |
| `pnpm format` | Prettier로 코드 정리 |
| `pnpm format:check` | Prettier 형식 검사 |
| `pnpm test` | Jest 단위 테스트 |
| `pnpm build` | Android·iOS용 JavaScript 묶음 생성(`dist/`). 설치 파일은 만들지 않는다. |

- 패키지 추가: `pnpm exec expo install <패키지>`로 SDK에 맞는 버전을 설치한다.

### 명령 도구

| 도구 | 용도 | 설치 |
| --- | --- | --- |
| `eas` | 앱 빌드·업데이트 | `brew install eas-cli` |
| `supabase` | 로컬 서버·DB 마이그레이션 | `brew install supabase` |
