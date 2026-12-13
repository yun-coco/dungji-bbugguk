# 기술 명세 v1.2

## 스택 및 저장소

React/TS/Vite, Tailwind/shadcn/ui, Lucide React, pnpm, Node LTS, Cloudflare Pages, GitHub Actions, Tally Free/Google Sheets/Apps Script, GA4/Amplitude, Vitest/RTL/Playwright. 버전은 Foundation에서 호환성 확인 및 lockfile 고정. TS strict, ESLint, Prettier. 별도 서버/DB/Turnstile/RHF/Zod/전역 상태/Husky/commitlint/Storybook 없음.

    .github/workflows/
    public/
    src/assets/
    src/components/ui/
    src/components/layout/   # TopBar Footer StickyCTA
    src/sections/            # Hero Problem Solution Features HowItWorks Coverage CTA
    src/features/signup/
    src/hooks/
    src/lib/analytics/       # index.ts types.ts ga4.ts amplitude.ts analytics.test.ts
    src/lib/utils.ts
    src/constants/
    src/styles/
    src/App.tsx
    src/main.tsx
    tests/e2e/
    .env.example
    .gitignore
    components.json
    vite.config.ts
    vitest.config.ts
    playwright.config.ts
    package.json
    pnpm-lock.yaml

main production, dev 통합(작업 브랜치 기준 및 PR 대상), feat/\* fix/\* chore/\*. CF Git integration PR preview, branch protection, CI typecheck/lint/format:check/test/test:e2e/build. 공개 수집은 최종 승인까지 비활성화 또는 production 배포 보류. local/preview 별도 테스트 폼/Sheets, 분석 기본 비활성화. production HTTPS, 무료 pages.dev. 환경변수 VITE_GA_MEASUREMENT_ID, VITE_TALLY_FORM_ID, VITE_AMPLITUDE_API_KEY(이름 제안), 공개용 ID만. Secret은 Apps Script Properties. 실제 개인정보 저장소는 비공개.

## 신청 연동 FR03--06/09

React local state, IntersectionObserver sticky. Tally 스크립트 첫 클릭 로드, native popup. 실제 open/close/page view/submit callback 및 postMessage 검증 후 사용, origin 검증, payload 전체 전송 금지. 성공마다 signup_success, 동일 제출 callback만 dedup(제출 ID 또는 검증된 popup lifecycle), 정상 재신청 허용. signup_completed 저장하지 않음. 폼 닫기 후 CTA 정상. 오류 시 직접 Tally 링크 fallback(UTM 전달 가능 여부 확인, 이벤트 누락 한계 표시). 실패한 SDK가 신청을 막지 않도록 격리. Tally 전화번호 010\[0-9\]{8} 전체 일치, 문자열 보관, 무료 입력 검증 불가 시 Sheets 방어적 정규화/검증. 전화번호 중복 제출 제한 해제. SMS 없음, 소유권 미확인.

## 분석 FR06--07/11

Amplitude 공식 분모 우선, 무료 Dashboard REST API 실제 검증 실패 시 GA4 Data API 대체(실험 전 선택, 중간 변경 금지). GA4 마케팅 분석, Amplitude 실시간/순차 퍼널. 공식 순방문자: 기간 내 page_view 고유 SDK 사용자, 일별 합산 금지. GA4 대체 totalUsers + page_view 필터 검증. SDK 사용자와 전화번호 신청자는 연결하지 않으므로 추정 전환율.

| 이벤트            | 조건                                | 속성                                  |
|:------------------|:------------------------------------|:--------------------------------------|
| page_view         | 실제 랜딩 조회, 자동/수동 중복 금지 | first_utm\_\*                         |
| cta_click         | 각 정상 클릭                        | cta_source, first_utm\_\*             |
| signup_form_view  | 실제 폼 표시 확인                   | cta_source, first_utm\_\*             |
| signup_form_close | 감지 가능한 닫기                    | cta_source, first_utm\_\*             |
| signup_success    | 정상 제출마다 1회                   | cta_source, first_utm\_\*             |
| signup_error      | 감지 가능한 오류                    | cta_source, error_type, first_utm\_\* |

cta_source hero/sticky/bottom. error_type은 사전 정의된 안전한 enum, 원문 오류 금지. GA4 signup_success Key Event. Amplitude autocapture/session replay off. 공통 track 타입, SDK 비동기 로드/오류 격리, SDK 자체 buffering 우선, 별도 큐는 기본적으로 없음. PII/폼 응답/전화번호/제출 payload/사용자 식별용 전화번호 해시 금지. URL query도 허용된 UTM 외 민감 정보가 전달되지 않게 검증. 익명 SDK ID만. Amplitude 순사용자 순차 funnel page_view→cta_click→signup_form_view→signup_success, 중간 이벤트 허용, 24h conversion window, 14일 분석, 채널/device/CTA attribution 검증. 공식 신청자는 24h 제한 없음. 이벤트 집계 비율은 순차 퍼널 아님.

First Touch: URL utm_source/medium/campaign/content, lowercase snake_case, campaign prelaunch. 최초 방문값(없으면 unknown) Local Storage에 고정, 재방문 덮어쓰기 금지. first_utm_source/medium/campaign/content를 Tally hidden fields와 Amplitude/GA4 공통 이벤트에 전달(필요한 GA4 custom dimensions 검증). GA4 기본 attribution은 별도. 저장소 삭제/브라우저 변경 한계. 채널 후보 instagram/paid_social, instagram/organic_social, everytime/community, naver_blog/organic_content, naver_cafe/community, kakao/messenger. content khu_post_01, yonsei_post_01, ad_image_a/b 예시; STEP5에서 확정. 홍보 채널은 대학 소속이 아님.

2026-12-13 운영 채널 결정: 인스타그램 유료 광고·프로필, 당근 유료 광고·게시물, 네이버 블로그, 에브리타임, 네이버·구글 검색을 구분한다. 홍보 링크의 source/medium/campaign/content는 운영자가 정하며, 미등록 값도 형식 검사를 통과하면 보존한다. UTM이 없는 방문의 검색 유입은 브라우저가 전달한 referrer가 허용된 네이버·구글 검색 주소일 때만 고정된 채널명으로 분류하며, 원본 검색 주소·검색어는 채널 값에 저장하지 않는다. 브라우저가 출처만 전달하거나 referrer를 감추면 검색 유입도 unknown일 수 있다. UTM이 하나라도 있으면 값별 형식 검사에 따르며 referrer로 보정하지 않는다.

## Sheets FR09--12

둥지뻐꾹_사전신청_실험, 비공개 운영자만 접근, 테스트 별도. Tally native integration 자동 append. 실제 헤더 매핑 검증.

-   raw_responses: submission_id, submitted_at, university, other_university, academic_status, home_region(선택), phone_number, privacy_consent, age_14_confirmed, first_utm_source/medium/campaign/content, cta_source. 원본 수정 금지(보존기간 삭제 제외).
-   valid_signups: 전체 행, normalized_university, is_in_period, is_phone_valid, is_test, is_valid_response, is_unique_applicant, is_unique_university_interest, invalid_reason. home_region은 적은 그대로 옮기고 유효성 판정에 쓰지 않는다. 필요시 normalized_phone. KST, 필수값/동의/형식/테스트 제외 검증. is_valid_response는 기간과 독립적인 기본 유효성, 실험용 두 unique flag는 is_in_period=true인 유효 응답만 대상으로 산출한다. 대학 alias config, 모호한 외대 등 수동 확인, 임의 매핑 금지. 시간순+submission_id tie-break. 유효 응답 중 전화번호 최초 1건 신청자, 전화번호+정규 대학 최초 1건 관심. 학적/채널은 최초 유효 신청 기준. 출시 안내 전화번호당 1회. UTM 누락 unknown 허용. 계산은 시트에 붙인 Apps Script(`apps-script/`)가 하고(2026-12-10 사용자 결정), 수동 예외 검토.
-   analytics_metrics: 공식 source, 기간 시작/종료, cutoff, metric, segment, value, updated_at, status. Apps Script 일일 9시 KST 전후 + 수동 실행. 전일 완료일까지 재조회, 누적 고유는 각 날짜 prefix 별 쿼리. 일별 고유 합산 금지. API 실패 시 이전 성공값 보존, 오류/갱신 시각 표시. 실제 API 접근/고유 집계/group by/페이지 제한 검증. API 키 비밀 저장.
-   ad_spend: 날짜/채널/creative/원화 지출 수동 기록.
-   config: KST 시작/종료, 목표, 예산, 공식 source, 대학 alias, 테스트 제외 규칙.
-   dashboard: 아래 지표.

대시보드: 공식 KPI(순방문자, 유효 신청자, 추정 전환율, 광고비, 진행일/14, 갱신 시각)는 동일 cutoff. 실시간 신청 수는 별도 표기. 일별 누적 방문자/신청자/전환율. 대학별 관심(PRD 대학 목록+기타 상세), 학적별 수/비율, 채널 및 creative별 방문자/신청자/추정 전환율, paid spend/CPA/방문 비용. CPA=해당 유료 채널 비용/해당 유효 신청자, 방문 비용=비용/해당 순방문자. 행동: CTA 전체 클릭/고유 클릭자/클릭률(고유 클릭 사용자 ÷ 같은 범위의 순방문자), 위치별 클릭, 폼 조회 고유, 제출 고유, 단계별 고유 수 비율. 분모0 공란, 100% 초과 정합성 점검. 채널별 고유 합계가 전체와 같다고 가정 금지. Amplitude UI 순차 퍼널 별도. section_view/heatmap/scroll/time/bounce custom 제외. 종료 후 Tally 원본과 Sheets 대조, 14일 데이터만 최종 확정. 보조 자동화 실패 시 사용자 승인 후 수동 대체, 핵심 집계 불가 시 실험 금지.

## 개인정보 FR08/NFR05

개인 명의로 운영하며 운영자 본인이 개인정보처리자(공개할 실명 및 법적 요건 확인 필요), /privacy, gureumun_property@naver.com. 전화번호 출시 안내/중복 제거, 인터뷰 참여를 원한 경우 인터뷰 일정 안내와 기프티콘 발송, 대학/학적/유입과 연고 지역(선택)은 수요 분석. 보존 기한은 [PRD](PRD.md)의 레코드별 정책을 따른다. Tally/Sheets/복제본 포함, 익명 집계만 보존. 광고 동의/유료 알림 없음. 출시 안내 채널 및 템플릿/동의 요건은 별도 검증(SMS 대안). 개인정보 수집·이용, 국외 이전, 위탁/저장 국가·수탁자·보유기간·거부권·만14세 미만 처리 확인. 개인정보보호법 28조의8 계약 관련 근거 적용 가능성은 미확인, 단일 체크박스 적법성 미확인. 필요 시 동의 UI 수정 승인. 법적 검증 완료 전 실제 수집 금지. Analytics 쿠키/식별자 및 국외 이전도 검토.

## SEO FR13

초기 index.html title/description/OG, favicon, robots, canonical(실제 URL 확정 후), preview noindex 검증. SSR/SSG/schema 추가 없음. 실제 공유 미리보기 확인. 2026-12-12 사용자 결정: 제목 `둥지뻐꾹 | 기숙사, 쉐어하우스 모집 소식 놓치지 마세요`, 설명 `매일 홈페이지를 확인하지 않아도, 빈자리가 있는지 일일이 문의하지 않아도 새로운 모집 소식을 알 수 있어요. 무료 출시 알림을 신청하세요.`, 공유 이미지 `public/og-image.png`(1200×630, 흰 바탕·3D 로고·진갈색 글자). 사이트 주소는 빌드 때 `%SITE_URL%`로 넣는다(운영 `https://dungji-bbugguk.pages.dev`, Preview는 `CF_PAGES_URL`). Preview의 noindex는 Cloudflare가 응답 헤더로 붙이며, `robots.txt`는 전체 허용이다.

## Technical PoC 및 차단 조건

Tally Free validation/hidden fields/popup callback/reopen/Sheets/모바일, Amplitude Free API 및 GA4 fallback, KST/고유 집계, 개인정보 적법성 조기 검토. 실제 계정·런타임 미검증. 공식 참고: https://tally.so/help/popup-forms ; https://tally.so/help/track-form-events-with-google-tag-manager-or-meta-pixel ; https://www.amplitude.com/docs/apis/analytics/dashboard-rest . 무료 권한을 보장하는 근거로 간주하지 않는다. 실패 시 영향/대안/비용을 사용자에게 제시하고 승인. 핵심 수집/정합성/법적 요건/모바일 신청/최종 디자인 미충족은 배포 차단.

## 운영 게이트 및 집계 경계 (FR04/09–12)

[PRD](PRD.md)의 운영 상태를 적용한다. 공개 수집 전에는 production Tally 폼 자체를 비공개/비활성화하거나 아직 생성·공개하지 않는다. UI 숨김만으로 직접 링크 제출을 막았다고 간주하지 않는다. 활성화/종료 시각과 설정 변경을 기록한다. 종료 후 동일 폼으로 수집하되 `is_in_period=false`로 실험에서 제외한다. 출시 발송 대상은 기간과 무관한 기본 유효 응답을 전화번호별 중복 제거한 별도 제한 접근 목록(시트 내 필터/뷰)으로 관리한다. 테스트 및 삭제 대상 제외. 실험 기간 외 응답이 실험 내 최초 신청/관심 판정을 바꾸지 않아야 한다.

공식 기간과 cutoff는 KST 반개구간 [start, end). API 날짜 파라미터의 포함 규칙을 PoC에서 확인하고 변환한다. 전일 완료일까지 집계하되 종료 시각을 넘지 않는다. 공식 기간 종료 후에는 그 기간만 재조회한다. API 실패 시 마지막 성공 snapshot 전체와 cutoff를 보존하고, 동일 cutoff의 신청 집계와만 결합한다. 채널/creative는 First Touch 기준 unknown 별도; SDK 사용자 속성 변화로 그룹 중복이 생기는지 검증한다. 최종 익명 집계 snapshot은 정합성 확인 후 보존하며 개인정보 삭제로 과거 KPI가 변하지 않도록 한다. 종료 후 신청 수는 별도 운영 지표로 표시한다.

## 외부 입력 및 개인정보 방어 (NFR05)

운영 UTM은 값별로 영문·숫자·점·밑줄·하이픈 1~64자만 허용하고 숫자가 9개 이상이거나 형식에 맞지 않는 값은 unknown으로 처리한다. 이메일과 전화번호 형태는 차단하되 모든 개인정보 검출을 보장하지 않는다. 원문 URL/query/referrer 및 자동 SDK 속성에 개인정보가 남지 않도록 실제 네트워크를 검사한다. 기타 대학명 등 자유 입력은 Sheets에 수식이 아닌 텍스트로 저장되어야 한다. Tally native 연동의 formula injection 방어를 가상 입력으로 확인하고, 실패하면 안전한 저장 방식 승인 전 수집 차단. 전화번호는 정제 결과가 정확한 010 형식인지 확인하고 시트 접근 권한도 확인한다. 원본 시트의 선행 0 보존은 요구하지 않는다(2026-12-13 사용자 결정). 삭제 절차는 Tally/Sheets/복제본과 백업·연동 로그의 실제 보존 범위를 확인하고 테스트한다. 브라우저 저장소에는 전화번호/폼 응답 금지. 개인정보 관련 법적 판단은 별도 검증 전 확정하지 않는다.

## v1.2 구현 세부 계약

### SDK 초기화 및 전달 (FR07, NFR04)
First Touch 검증과 법적 수집 조건 확인 후 SDK를 초기화한다. 자동 page_view와 수동 전송 중 하나만 선택한다. SDK 초기화 전 page_view/CTA/제출 이벤트가 발생하는 fixture로 SDK 자체 buffering 및 순서 보존을 검증한다. 두 SDK의 초기화·전송 실패는 서로 및 신청 흐름과 격리한다. 초기화 실패/차단/페이지 이탈로 인한 유실 가능성은 기록하고 전송 성공을 보장한다고 표현하지 않는다. SDK buffering이 부족하면 최소한의 메모리 큐(안전한 속성만, 유한 크기·수명, 순서 유지, 실패 시 폐기)를 제안하고 사용자 승인 후 도입한다. 영구 저장 큐는 범위 밖이다. 동일 callback dedup은 제출 단위이며 재신청을 막지 않는다. React StrictMode 및 재렌더링에서 page_view 중복 여부를 확인한다.

### 공식 분석 도구 PoC (FR06/07/11/12)
Amplitude 무료 프로젝트에서 실제 Dashboard REST API 인증, 기간 전체 고유 사용자, 이벤트 총수/고유 수, first_utm 그룹, 날짜 경계 및 제한을 가상 이벤트로 검증한다. GA4 대안도 실제 Data API로 검증한다. GA4 이벤트 범위 custom dimensions 4개(first_utm_source/medium/campaign/content) 및 필요한 cta_source를 사전 등록하고 데이터 반영을 기다린다. Reporting Identity와 시간대 설정을 기록하고 실험 기간 고정한다. totalUsers를 page_view 및 랜딩 경로로 필터링하고 전체 기간 고유 수를 조회한다. 이벤트별 지표는 해당 이벤트 필터로 별도 조회한다. custom dimension의 scope/호환성, thresholding, sampling, cardinality, (other), pagination, quota 및 누락 여부를 응답과 UI에서 확인한다. 동일 설정·기간·필터로 UI/API를 비교하고 차이는 설명한다. GA4 기본 마케팅 attribution과 실험 First Touch는 분리한다. GA4가 공식 분모가 되면 공식 채널/행동 집계도 동일 도구 기준으로 산출하고 Amplitude 순차 퍼널은 별도 표시한다. 두 도구 모두 핵심 집계 검증 실패 시 실험 시작 차단; 보조 지표 수동 대체는 승인 필요. 무료 권한 및 API 응답은 아직 미검증이다.

### UTM 설정 및 운영 인계 (FR06, NFR05)
개발/preview는 가상 허용 목록을 쓰고 운영은 UTM 각 값을 독립적으로 형식 검사한다. 운영 값은 영문·숫자·점·밑줄·하이픈 1~64자이며 숫자가 9개 이상인 값과 형식 위반 값은 unknown으로 처리한다. 다른 정상 값은 보존한다. 이메일·전화번호 형태는 차단하지만 모든 개인정보 검출을 보장하지 않으므로 홍보 링크에는 개인정보를 넣지 않는다. 최초 방문의 검증된 값만 저장하며 unknown도 재방문으로 덮어쓰지 않는다. 설정 변경 이력과 적용 시각을 기록한다. 자동 URL/referrer 수집은 초기화 전에 안전하게 설정하고 실제 네트워크로 검증한다. 설정 미확정 또는 PII 유출 시 수집 차단.

### 삭제 및 집계 보존 (FR08/10/12, NFR05)
레코드별 submitted_at 및 삭제 예정 시각을 제한 접근 저장소에서 관리한다. 월 단위 기한 계산과 시간대, 출시 안내 시각, 사업 포기 시각을 기록하고 먼저 도래한 조건을 적용한다. 운영자가 수동으로 삭제하며, 삭제 작업은 원본·정제 시트·Tally·복제본 및 실제 접근 가능한 백업/로그에 적용하고 잔존 범위와 법적 처리 방안을 확인한다. 재신청으로 이전 레코드 기한을 갱신하지 않는다. 삭제 후 남은 유효 레코드만 출시 대상에 포함하며 발송 중복 방지는 실제 출시 단계에서 별도 검증한다. 최종 확정 전 삭제가 발생하면 집계 영향과 판정 가능성을 검토하고 정합성 불명 시 보류한다. 삭제를 늦춰 집계를 맞추지 않는다. 확정 후에는 개인 식별자·전화번호 해시·행 단위 자료 없는 익명 집계만 보존하고 공식 결과를 고정한다. 소수 집계의 재식별 위험 및 보존 범위는 법적 검토에서 확인한다.

### 운영 경계 추가 확인
직접 링크 fallback의 UTM/CTA 전달과 폼 재개방, callback의 실제 제출 단위 식별, native Sheets 텍스트 안전성은 PoC에서 확인한다. 실패 시 기존 요구사항을 임의 완화하지 않는다. Phase 9의 배포(실제 신청 활성화) 승인과 STEP5 이후 공식 실험 시작 승인은 별개다. 운영 폼 비활성화 상태에서 배포 검증하고 법적 검증([개인정보 차단 조건](PRIVACY_REVIEW.md#미해결-차단-조건-실제-수집-전)) 완료 후 배포 승인과 함께 활성화한다. 실험 시작 전 신청은 공식 집계에서 제외하고, 실제 운영 설정·기간·공식 도구 확정 후 실험을 시작한다. 시작 전 직접 링크 차단과 종료 후 수집 유지 모두 검증한다. 실험 종료 후 분석 이벤트가 계속 발생하더라도 공식 기간 필터로 제외한다.
