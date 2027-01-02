# 랜딩 페이지

- 랜딩 페이지
  - 출시 알림 신청을 통한 수요 검증용
- 위치
  - 코드: 이 폴더(`src/`)
  - 설정 파일(`package.json`, `vite.config.ts` 등): 저장소 루트
  - 명령은 저장소 루트에서 실행
- 관련 문서
  - [랜딩 페이지 명세](../docs/landing-page/README.md)
  - [작업 규칙](AGENTS.md)
  - [저장소 공통 안내](../README.md)

## 실행 방법

### 버전

| 도구 | 버전 | 고정 위치 |
| --- | --- | --- |
| Node.js | 26.13.1 (Active LTS "Lithium") | `.nvmrc`, `package.json` `engines.node` |
| pnpm | 12.23.0 | `package.json` `packageManager`, `engines.pnpm` |

- 의존성 버전은 `pnpm-lock.yaml`로 고정
- Node 25부터 Corepack이 기본 포함되지 않으므로 pnpm은 직접 설치

```bash
nvm install && nvm use        # .nvmrc의 Node 버전 사용
npm install -g pnpm@12.23.0   # 해당 Node에 pnpm 설치
pnpm install                  # lockfile 기준 의존성 설치
pnpm exec playwright install chromium webkit   # E2E 브라우저(최초 1회)
```

### 스크립트

| 명령 | 설명 |
| --- | --- |
| `pnpm install` | 의존성 설치 (CI는 `--frozen-lockfile`) |
| `pnpm dev` | 개발 서버 실행 |
| `pnpm build` | 타입 검사 후 production 빌드(`dist/`) |
| `pnpm preview` | 빌드 결과를 로컬에서 미리보기 |
| `pnpm lint` | ESLint 검사 |
| `pnpm format` | Prettier로 코드 정리 |
| `pnpm format:check` | Prettier 형식 검사 (Markdown 문서는 제외) |
| `pnpm typecheck` | TypeScript strict 타입 검사 |
| `pnpm test` | Vitest 단위 테스트 1회 실행 (`src/**/*.test.tsx` colocated) |
| `pnpm test:watch` | Vitest 감시 모드 |
| `pnpm test:e2e` | Playwright E2E (Chromium·WebKit, production 빌드를 preview로 실행) |

- GitHub Actions CI(`.github/workflows/ci.yml`)
  - 실행 시점: [저장소 자동 검사](../CONTRIBUTING.md#자동-검사)의 `Landing` 조건
  - 순서: 설치 → typecheck → lint → format:check → test → test:e2e → build
  - Playwright 브라우저는 캐시해 두고 typecheck~test와 동시에 설치
  - `docs/`, `apps-script/`만 바뀌면 브라우저 설치와 test:e2e를 건너뜀(`main` 대상은 항상 실행)

### 환경변수와 테스트/운영 분리

- 변수 관리
  - 변수 이름은 `.env.example`에만 기록하고 실제 값은 커밋하지 않음
  - `.gitignore`가 `.env.example`을 제외한 모든 `.env*` 파일을 차단
- 공개 범위
  - `VITE_` 변수는 브라우저 번들에 포함되므로 공개용 ID만 사용
  - 비밀값은 Apps Script Properties 등 서버 쪽에 보관

| 환경 | 값을 넣는 곳 | 사용하는 값 |
| --- | --- | --- |
| 로컬 개발 | `.env.development` (`.env.example`을 복사) | 테스트 Tally 폼, 분석 ID는 비워 둠(기본 비활성) |
| Preview (PR 미리보기) | Cloudflare Pages Preview 환경변수 | 테스트 Tally 폼·테스트 Sheets, 분석 ID는 비워 둠 |
| Production | Cloudflare Pages Production 환경변수 | 운영 값. 개인정보 차단 조건 해결과 배포 승인 전에는 운영 폼을 비활성화하거나 등록하지 않음 |

- 변수: `VITE_GA_MEASUREMENT_ID`, `VITE_TALLY_FORM_ID`, `VITE_AMPLITUDE_API_KEY`
- 운영 정책: [PRD 실험 전후 운영 정책](../docs/landing-page/PRD.md), [TECH_SPEC](../docs/landing-page/TECH_SPEC.md)
