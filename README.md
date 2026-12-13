# 둥지뻐꾹

대학생을 위한 기숙사·학사·쉐어하우스 정보, 비용 비교 및 모집 알림 서비스. 현재는 출시 알림 신청을 통한 수요 검증 단계.

-   [공통 디자인 방향](docs/design/DESIGN_BRIEF.md)
-   [디자인 시스템](docs/design/DESIGN_SYSTEM.md)
-   [랜딩 페이지 명세](docs/landing-page/README.md)

저장소 이름 dungji-bbugguk, 공개 GitHub 저장소 예정. 아직 구현·계정 생성·배포되지 않았다. 향후 앱/관리자 기능은 별도 명세로 분리한다.

## 실행 방법

### 버전

| 도구 | 버전 | 고정 위치 |
| --- | --- | --- |
| Node.js | 26.13.1 (Active LTS "Lithium") | `.nvmrc`, `package.json` `engines.node` |
| pnpm | 12.23.0 | `package.json` `packageManager`, `engines.pnpm` |

의존성 버전은 `pnpm-lock.yaml`로 고정한다. Node 25부터 Corepack이 기본 포함되지 않으므로 pnpm은 직접 설치한다.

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

GitHub Actions CI(`.github/workflows/ci.yml`)는 `dev`·`main` 대상 PR과 push에서 설치 → typecheck → lint → format:check → test → test:e2e → build 순으로 실행한다. Playwright 브라우저는 캐시해 두고 typecheck~test와 동시에 설치한다. `dev` 대상에서 `docs/`, `apps-script/`, `*.md`만 바뀌면 브라우저 설치와 test:e2e를 건너뛴다.

### 환경변수와 테스트/운영 분리

변수 이름은 `.env.example`에만 기록하고 실제 값은 커밋하지 않는다. `.gitignore`가 `.env.example`을 제외한 모든 `.env*` 파일을 차단한다. `VITE_` 변수는 브라우저 번들에 포함되므로 공개용 ID만 쓰고, 비밀값은 Apps Script Properties 등 서버 쪽에 둔다.

| 환경 | 값을 넣는 곳 | 사용하는 값 |
| --- | --- | --- |
| 로컬 개발 | `.env.development` (`.env.example`을 복사) | 테스트 Tally 폼, 분석 ID는 비워 둠(기본 비활성) |
| Preview (PR 미리보기) | Cloudflare Pages Preview 환경변수 | 테스트 Tally 폼·테스트 Sheets, 분석 ID는 비워 둠 |
| Production | Cloudflare Pages Production 환경변수 | 운영 값. 개인정보 차단 조건 해결과 배포 승인 전에는 운영 폼을 비활성화하거나 등록하지 않음 |

변수: `VITE_GA_MEASUREMENT_ID`, `VITE_TALLY_FORM_ID`, `VITE_AMPLITUDE_API_KEY`. 운영 정책은 [PRD 실험 전후 운영 정책](docs/landing-page/PRD.md)과 [TECH_SPEC](docs/landing-page/TECH_SPEC.md)을 따른다.

