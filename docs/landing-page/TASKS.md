# 개발 태스크 v1.2

[PRD](PRD.md) 요구사항 및 [TEST_PLAN](TEST_PLAN.md) 검증 ID 참조. 각 Phase는 이전 Phase 승인 후 시작한다. 작업 범위와 AC 외 공통 완료 기준은 TEST_PLAN, 작업 규칙은 [AGENTS](../../AGENTS.md)를 따른다.

## Phase 1. Foundation

| ID | 상태 | 선행 | 작업 범위 | 요구사항 | 테스트 | Acceptance Criteria |
| --- | --- | --- | --- | --- | --- | --- |
| D01 | DONE | 없음 | 기존 코드 조사 및 계획 | NFR07 | T14 | 기존 구조·충돌·변경 계획 기록 및 승인 |
| D02 | DONE | D01 | 스택/디렉터리/스크립트 | NFR07 | T14 | lockfile 및 README 명령 일치, dev/build 성공 |
| D03 | DONE | D02 | lint/TS/테스트 설정 | NFR07 | T14 | strict, lint, format, unit/E2E 기본 실행 성공 |
| D04 | DONE | D03 | CI/env/preview | NFR05 NFR07 | T10 T14 | CI 전 검사, branch protection 확인, 테스트 환경 분리 |

## Phase 2. Technical PoC

| ID | 상태 | 선행 | 작업 범위 | 요구사항 | 테스트 | Acceptance Criteria |
| --- | --- | --- | --- | --- | --- | --- |
| D05 | DONE | D04 | Tally PoC | FR04 FR05 FR06 FR09 NFR04 NFR05 | T04 T05 T05.a T06 T08 T13 | 실제 무료 폼 재신청/hidden/콜백/텍스트 저장/직접 링크 차단 증거 및 대안 기록 |
| D06 | IN PROGRESS | D05 | Analytics API PoC | FR07 FR11 FR12 NFR08 | T07 T07.a T09 T09.a T09.b T14 | 무료 API 및 GA4 대안, 기간 고유/group by/cutoff, SDK buffering 및 실제 UI/API 비교 증거 |
| D07 | DONE | D06 | 개인정보 조기 검토 | FR08 NFR05 | T10 | 처리자·국외 이전·동의·삭제 검토 및 미해결 차단 조건 기록 |

## Phase 3. Design Exploration

| ID | 상태 | 선행 | 작업 범위 | 요구사항 | 테스트 | Acceptance Criteria |
| --- | --- | --- | --- | --- | --- | --- |
| D08 | DONE | D07 | 버전1·2 시안 | FR01 | T01 | Brief 기반 방향 정리, 스킬별 설치·실행 가능 여부와 버전 기록, 별도 worktree·세션에서 동일 카피/레이아웃 Hero+Problem 참고 버전 2개 시안 비교 |
| D09 | DONE | D08 | 디자인 선택 | FR01 | T01 | 사용자 선택 및 자산/제안 카피 승인 기록 |

2026-12-02 사용자 결정: D06·D07이 일부 미검증인 상태에서 D08을 진행한다. 남은 검증은 통과로 처리하지 않으며 GA4 확인에서 문제가 나오면 별도 브랜치에서 다룬다. 실행 기록은 [디자인 탐색 기록](DESIGN_EXPLORATION.md).

2026-12-02 사용자 결정: 첫 시안 3개를 쓰지 않고 참고 화면 버전 2개로 다시 만든다. 새 기록은 [디자인 탐색 기록 2](DESIGN_EXPLORATION_2.md).

2026-12-03 사용자가 버전1을 고르고 서비스 이름 표시·글꼴·자산·제안 카피·비활성 안내 문구를 승인했다. 기록은 [디자인 탐색 기록 2](DESIGN_EXPLORATION_2.md) 10번이다. 실제 휴대폰·Safari·Firefox·화면 읽기 프로그램 확인은 미검증이다.

## Phase 4. Design System

| ID | 상태 | 선행 | 작업 범위 | 요구사항 | 테스트 | Acceptance Criteria |
| --- | --- | --- | --- | --- | --- | --- |
| D10 | DONE | D09 | 디자인 토큰 | FR01 NFR02 | T01 T12 | 선택한 시안을 만든 스킬을 적용해 토큰/상태/대비/폰트 라이선스 기록 |
| D11 | DONE | D10 | 공통 UI | FR02 NFR01 NFR02 | T02 T12 | 공통 컴포넌트 및 breakpoint/키보드 확인 |

2026-12-03 D10 증거: 토큰·상태·대비·글꼴 라이선스·스킬 적용(Frontend Design 1.1.1)은 [디자인 시스템](../design/DESIGN_SYSTEM.md)에 기록했다. 사용자는 버전1을 기준으로 삼아 [디자인 명세](DESIGN_SPEC.md#레이아웃-및-상호작용)의 1280px 제목 크기와 알림 카드 여백을 맞추기로 했고, 눌림·비활성·오류·링크 모습은 임시 예시 화면을 보고 승인했다. T12 중 대비 계산과 신청 버튼의 키보드 focus·reduced motion만 확인했다. 실제 기기·실제 Safari·Firefox·화면 읽기 프로그램·200% 확대·Lighthouse는 미검증이며, 새로 승인한 네 가지 상태는 D10 시점에 제품 코드에 없었다.

2026-12-03 D11 증거: [디자인 시스템의 공통 컴포넌트](../design/DESIGN_SYSTEM.md#공통-컴포넌트). 사용자 결정은 shadcn/ui Button 사용과 글꼴 자체 배포다. typecheck, lint, format:check, unit(1개), E2E(smoke 16개, Chromium·WebKit), build 통과. breakpoint·키보드·focus·reduced motion은 저장소에 남기지 않은 임시 화면에서 확인했다. CTA 가시성 자동화(T02)는 화면에 CTA를 놓는 D12 이후에 한다. 실제 휴대폰·실제 Safari·Firefox·화면 읽기 프로그램·200% 확대·Lighthouse는 미검증이다. Phase 4의 PR·CI·preview·사용자 승인은 남아 있다.

## Phase 5. Landing Page

| ID | 상태 | 선행 | 작업 범위 | 요구사항 | 테스트 | Acceptance Criteria |
| --- | --- | --- | --- | --- | --- | --- |
| D12 | DONE | D11 | TopBar/Hero | FR01 FR02 | T01 T02 | 승인 카피/목업 및 레이아웃 일치(출시 안내는 2026-12-03 사용자 결정으로 삭제) |
| D13 | DONE | D12 | Problem/Solution | FR01 FR02 | T01 T02 | 승인 카피와 모바일/desktop 배치 일치 |
| D14 | DONE | D13 | Features(How 구역은 2026-12-03 사용자 결정으로 삭제) | FR01 FR02 | T01 T02 | 정적 목업 및 가격 정책 일치(가상 예시 표시는 2026-12-03 사용자 결정으로 삭제) |
| D15 | DONE | D14 | Coverage/CTA/Footer | FR01 FR02 | T01 T02 | PRD 대학 목록 및 카피/링크 일치, 선택 스킬을 적용한 전체 페이지 검토·사용자 승인 기록 |

2026-12-03 D12~D15 증거: 사용자가 로컬 화면을 보며 여러 차례 고친 뒤 전체 페이지를 "디자인 확정"으로 승인했다. 스킬은 Frontend Design 1.1.1이다. 문구와 구성 변경은 [디자인 명세](DESIGN_SPEC.md)와 [PRD](PRD.md)의 대학 목록에 반영했고, 화면 값은 [디자인 시스템](../design/DESIGN_SYSTEM.md#확인과-미확인)에 기록했다. typecheck, lint, format:check, unit(1개), E2E(smoke 16개, Chromium·WebKit), build(`CF_PAGES_BRANCH=main` 포함) 통과. T02의 주요 콘텐츠·CTA 가시성은 저장소에 남기지 않은 임시 점검으로만 확인했고, 자동화 파일은 사용자 결정으로 남기지 않아 T02 자동화는 미완료다. `/privacy` 링크는 D22 전에 미리 연결했으며 지금은 랜딩이 다시 보인다. 대학 이름과 캠퍼스 이름은 위키백과·검색 기준이며 공식 공시 확인 전이다(서울여자대학교·한국예술종합학교의 본 캠퍼스 이름 포함). 2026-12-04에 Firefox 엔진, iOS 시뮬레이터 Safari, axe, 화면 200% 확대, 로컬 Lighthouse를 추가로 확인했고 글자만 200% 확대할 때의 넘침은 고쳤다([결과](../design/DESIGN_SYSTEM.md#확인과-미확인)). 실제 휴대폰·맥 Safari·Android Chrome·화면 읽기 프로그램의 실제 읽기는 미검증이다. 2026-12-04에 빠뜨렸던 D15의 전체 화면 스킬 검토를 하고, 사용자 선택으로 첫 화면·띄어쓰기와 Emil Design 다듬기(D25 항목 중 일부 선행)를 반영했다([기록](../design/DESIGN_SYSTEM.md#디자인-스킬-적용)). Web Design Guidelines 검토는 D25에 남아 있다. Phase 5는 [PR #5](https://github.com/yun-coco/dungji-bbugguk/pull/5)의 CI와 preview를 2026-12-04에 확인했고, 2026-12-05에 사용자가 머지했다(dev `d1d5a4b`). 승인 뒤 사용자 요청으로 Hero에도 지역학사 알림을 더해 카드 3개가 됐고, 시안 화면(`concepts/`, `src/concepts/v1`, `v2`)을 삭제했다(git `e8c39d9`에 있음). 로고 원본 2개(`logo.png`, `logo-3d.png`)는 `docs/landing-page/images/`로 옮겼다.

## Phase 6. Signup Integration

| ID | 상태 | 선행 | 작업 범위 | 요구사항 | 테스트 | Acceptance Criteria |
| --- | --- | --- | --- | --- | --- | --- |
| D16 | IN PROGRESS | D15 | Sticky CTA | FR03 | T03 | 가시성/open/close 조건 자동 검증 |
| D17 | DONE | D16 | Tally 신청 | FR04 FR05 FR09 | T04 T05 | 질문 유형·순서/제출 카피/필수값/완료/재신청/reload/실제 저장 확인 |
| D18 | DONE | D17 | Fallback | NFR04 | T13 | 실패 격리 및 직접 링크 정책/누락 표시 확인 |

2026-12-03 D16 일부 선행(사용자 요청): 하단 고정 버튼과 Hero·하단 CTA 가시성에 따른 숨김을 만들었다. 폼이 열린 동안 숨기기, 닫은 뒤 복귀, T03 자동화는 남아 있다. 비활성 운영 상태의 안내 표시는 D17에서 한다.

2026-12-05 D16 증거: 팝업이 열리면 고정 버튼이 숨고 닫으면 다시 나타나며, focus가 누른 버튼으로 돌아간다. 저장소에 남기지 않은 임시 점검(Playwright Chromium·WebKit·Firefox 390px, 열기·닫기는 Chromium 1280px도)으로 확인했다. T03 자동화 파일은 사용자 결정으로 만들지 않아 AC의 "자동 검증"은 미완료다.

2026-12-05 D17 증거: Hero·고정·하단 버튼이 첫 클릭에 Tally 스크립트를 불러와 시험 폼 팝업을 열고 `cta_source`를 숨은 필드로 보낸다. 연타해도 팝업은 1개이며 새로고침 뒤에도 다시 열린다. 폼 ID가 없으면 비활성 안내만 보이고 Tally 요청과 직접 링크가 없다. 2026-12-07 사용자 요청으로 비활성 안내를 버튼 아래 상자 대신 어두운 말풍선 툴팁(shadcn/ui Tooltip)으로 바꿨다. 임시 점검(Chromium·WebKit·Firefox)에서 마우스 올림·치움, 클릭, 다시 클릭, Escape, 키보드 focus(`aria-describedby` 연결)로 열고 닫히며, 390px 터치(Chromium·WebKit)로 Hero·고정·맨 아래 버튼을 누르면 열리고 바깥을 누르면 닫힌다. 320px에서도 화면 안에 있고 가로 넘침이 없으며 `tally.so` 요청이 없다. 맨 아래 CTA(`ink` 바탕)에서는 `sub` 테두리로 말풍선을 구분하지만 꼬리는 바탕에 묻힌다. 2026-12-06에 사용자 승인으로 시험 폼의 대학 목록을 40곳+기타(랜딩과 이름·순서 일치)로 바꾸고 설명 문장을 넣어 게시했다. 임시 점검(Chromium 390px)에서 질문 순서(대학교, 기타일 때 대학교 이름, 상황, 전화번호, 동의), 제출 버튼 카피, 빈 제출 시 필수 안내 4개, 가상 신청 2건(경희대학교·hero, 기타·bottom)의 완료 화면, 닫은 뒤 focus 복귀, 새로고침 뒤 재신청, 브라우저 localStorage 미사용을 확인했고, Tally와 시험 Sheets에 2행이 `cta_source`와 함께 저장됐다. 전화번호 칸은 누른 직후 잠깐 뒤에 `+82`를 채우며, 자동 입력이 그보다 빠르면 `+82` 없이 들어가 형식 오류가 되는 경우가 있었다(실제 기기·자동 완성에서의 동작은 미확인). 같은 날 기타를 고르고 대학교 이름을 비운 제출은 안내("1개의 질문에 주의가 필요합니다")와 함께 막혔고 저장 신호가 없었다. iOS 18.5 시뮬레이터(iPhone 15 Pro, Safari)에서 팝업 열기, 대학 목록 펼침, 팝업 안 스크롤 뒤 제출 버튼이 홈 표시줄에 가리지 않음, 전화번호 칸의 `+82` 채움과 입력을 확인했다(제출 안 함). 이어서 사용자 승인으로 이 시뮬레이터의 화면 키보드를 켜고(`AutomaticMinimizationEnabled` false, 유지) 확인했다. 전화번호 칸은 숫자 키패드가 뜨고 입력칸과 제출 버튼이 키보드 위에 보인다. 대학 목록을 연 상태에서는 화면이 위로 밀려 첫 항목과 닫기 버튼이 잠시 가려지지만 아래로 밀면 다시 보인다. 남은 것: 실제 휴대폰의 키보드·safe area·전화번호 자동 완성, Android Chrome. 동의 문구는 D22에서 정한다(현재 "동의함"만 있음). `first_utm_*`는 D19에서 보낸다. 확인한 Tally 팝업의 한계: Escape로 닫히지 않고, 닫기 버튼에 접근성 이름이 없으며, WebKit에서는 열린 뒤 focus가 팝업 안으로 옮겨가지 않을 수 있다.

2026-12-05 D18 증거: 임시 점검(Chromium·WebKit·Firefox, 320×568·1440×900)에서 `tally.so`를 차단하면 누른 버튼 곁에 안내와 직접 링크가 보이고 가로 넘침이 없으며, 차단을 풀고 다시 누르면 팝업이 열린다. 스크립트가 응답하지 않으면 10초 뒤 같은 안내를 보인다. 스크립트는 왔지만 팝업 안의 폼(`tally.so/popup`)이 차단되거나 응답하지 않으면 Tally는 로딩 표시를 계속 두어서, 10초 뒤 팝업을 닫고 같은 안내를 보이게 했다. 직접 링크가 새 창에서 시험 폼을 여는 것은 Chromium 390px에서 확인했다. 직접 링크는 폼 ID가 있을 때만 만들고 `cta_source`만 붙인다. 누락 표시: 직접 링크로 한 신청은 랜딩의 분석 이벤트가 남지 않는다(D19 이후에도 해당). 분석 SDK 실패 격리는 D19에서 확인한다. Phase 2의 Tally 시험 화면(`/poc/tally/`)은 삭제하고 도우미는 `src/features/signup/tally.ts`로 옮겼다. 2026-12-07 사용자 요청으로 열기 실패 안내를 버튼 곁 상자에서 화면 위 토스트(shadcn/ui Sonner, 사용자 결정으로 `sonner` 설치, 닫을 때까지 유지)로 바꿨다. 임시 점검(Chromium·WebKit·Firefox, 320·390·1440px)에서 `tally.so`를 막으면 위 가운데에 토스트 1개가 화면 안에 뜨고(`aria-live` polite), 6초 뒤에도 남으며, 닫기·링크를 누르면 닫히고, 다시 실패해도 1개이며, 고정 버튼에서도 뜨고, 차단을 풀고 다시 누르면 팝업이 열린 뒤 1.3~1.6초 안에 닫힌다. 링크는 `cta_source`가 붙은 새 창이다.

2026-12-05 사용자 결정(순서 변경): Phase 6을 시험 폼으로 마친 다음, D22의 개인정보 처리방침·동의 문구를 D19보다 먼저 만들고, 정식 배포와 함께 실제 신청을 연다([PRD 운영 정책](PRD.md#실험-전후-운영-정책-fr04-fr0912)). 분석(Phase 7) 전에 들어온 신청은 출시 알림 대상이지만 실험 집계에서 제외한다. 실제 신청을 열기 전 [개인정보 차단 조건](PRIVACY_REVIEW.md#미해결-차단-조건-실제-수집-전)은 그대로 적용한다. D22를 시작할 때 D22·D27의 선행·AC와 관련 문서를 이 순서에 맞춘다. 2026-12-08 반영: D22 선행 D21→D18, D19 선행 D18→D22, D22·D27 AC와 README·TECH_SPEC·TEST_PLAN·PRIVACY_REVIEW의 수집 활성화 문장을 고쳤다. D22는 Phase 8 표에 그대로 두고 Phase 7보다 먼저 한다.

## Phase 7. Analytics & Data

| ID | 상태 | 선행 | 작업 범위 | 요구사항 | 테스트 | Acceptance Criteria |
| --- | --- | --- | --- | --- | --- | --- |
| D19 | IN PROGRESS | D22 | UTM/dual analytics | FR06 FR07 NFR05 | T06 T06.a T07 T07.a T07.b | first touch, 설정 분리, 초기화 지연, 안전한 속성, 정상 제출별 이벤트 및 중복 콜백 검증 |
| D20 | DONE | D19 | Sheets 정제 | FR09 FR10 NFR05 | T05 T08 T10.a | fixture 전체 통과, 기간 외 분리 및 안전한 텍스트 저장 |
| D21 | IN PROGRESS | D20 | API/dashboard | FR11 FR12 | T09 T09.a T09.b T09.c | 동일 cutoff, 고유 집계, 오류 보존, 종료 후 분리 검증 |

2026-12-10 D19 증거: `src/lib/analytics`(UTM 허용 목록, First Touch, GA4·Amplitude 이중 전송, 제출 ID별 1회) 구현, 단위 테스트(T06·T06.a·T07 규칙) 통과. beta 키로 브라우저 확인: `page_view`·`cta_click`·`signup_form_view`·`signup_form_close`·`signup_success`가 두 도구에 1회씩, 허용 목록 밖 값·전화번호·`utm_term`은 보내지 않음, 재방문해도 첫 유입 유지, 한 도구가 막히거나 4초 늦어도 팝업 정상. Tally 스크립트가 랜딩 주소의 query 전체를 팝업에 넘기는 문제를 확인해 UTM을 읽은 뒤 주소에서 query를 지움. GA4 beta 속성: 이벤트 데이터 보관 14개월, `signup_success` 주요 이벤트, 새 활동 시 재설정 끔(사용자 승인). 운영 UTM 허용 목록은 비어 있음(STEP5 승인 후).

2026-12-10 D20·D21 사용자 결정: 시트 수식 대신 시트에 붙이는 Apps Script(`apps-script/`)가 계산한다. 증거: 데이터 fixture(T08·T10.a)와 조회 계획·대시보드(T09.c) 단위 테스트 통과, beta Amplitude 실제 응답을 같은 해석기로 읽어 확인. 2026-12-11 시험 시트(Beta)에 설치해 확인: 가짜 신청 14건 정제(만 14세 확인 전 응답 무효, 이상 전화번호 `invalid_phone`, `=1+1` 글자 그대로, 기타 대학 수동 확인 표시, KST 변환과 6개월 삭제 기한), 매시간 자동 실행 성공, Amplitude 날짜별 누적 순방문자와 채널별 값 수집, 같은 기준 시각(전일 0시)으로 KPI 계산. Apps Script 편집기와 메뉴 실행은 Google 계정이 여러 개 로그인된 창에서 실패하므로 그 계정 하나만 로그인한 창(시크릿 창)에서 연다.

## Phase 8. Privacy & SEO

| ID | 상태 | 선행 | 작업 범위 | 요구사항 | 테스트 | Acceptance Criteria |
| --- | --- | --- | --- | --- | --- | --- |
| D22 | DONE | D18 | Privacy | FR08 NFR05 | T10 T10.a | 승인된 동의 문구·처리방침(/privacy) 적용, 시험 폼·시트로 레코드별 삭제 절차 실제 시험, [개인정보 차단 조건](PRIVACY_REVIEW.md#미해결-차단-조건-실제-수집-전) 중 D22 항목의 해결 또는 남은 사유 기록. 분석 항목은 D06 PoC 기준으로 적고 D19 구현과 다르면 처리방침을 고친다 |
| D23 | DONE | D22 | SEO | FR13 | T11 | 초기 HTML OG 및 실제 공유 preview 확인 |

2026-12-10 D22 진행: `/privacy` 처리방침 초안 페이지(`privacy.html`, `src/privacy/`)를 만들었다. 사용자 결정(국외 이전은 처리방침 공개, 보호책임자 실명 공개, 동의 문구, 분석 쿠키는 처리방침 안내)은 [개인정보 검토](PRIVACY_REVIEW.md#동의)와 [디자인 명세](DESIGN_SPEC.md#신청-폼)에 기록했다. 시험 폼의 동의 문구를 바꿔 게시했고(처리방침 링크는 dev 주소), 가상 신청 1건으로 삭제 절차를 시험했다([결과](PRIVACY_REVIEW.md#보관삭제)). 같은 날 남은 빈칸을 모두 정했다: 만 14세 이상 확인 체크박스 추가, 이름은 받지 않음, 분석 기록 14개월 보존, Google 연락처·Amplitude 저장 지역(미국)·Cloudflare 보관 문구는 공식 자료로 확인, 2단계 인증 줄은 빼기, 시행일은 정식 배포일(D27에서 날짜 기재). 같은 날 처리방침 문구를 사용자가 확정했다(덧붙인 설명 문장을 빼고 법정 기재 항목만 남김). 법적 검토(차단 조건 2·3)는 전문가 확인 없이 현재 방식으로 출시하기로 사용자가 결정했다. 2026-12-10 [PR #7](https://github.com/yun-coco/dungji-bbugguk/pull/7)을 사용자가 머지했다(dev `6b9a49b`).

2026-12-12 D23 진행: 사용자가 공유 문구와 이미지를 정했다(제목 `둥지뻐꾹 | 기숙사, 쉐어하우스 모집 소식 놓치지 마세요`, 설명은 Hero 카피에서 따온 두 문장, 이미지는 가운데 정렬 B안에 "둥지뻐꾹" 글자를 진갈색으로). `index.html`에 title·description·canonical·OG·`twitter:card`·favicon·apple-touch-icon을 넣고 `public/`에 `og-image.png`(1200×630)·`favicon.png`·`apple-touch-icon.png`·`robots.txt`(전체 허용)를 추가했다. `privacy.html`에는 favicon만 넣었다. 주소는 `vite.config.ts`의 플러그인이 빌드 때 `%SITE_URL%`에 넣는다(운영은 `https://dungji-bbugguk.pages.dev`, Preview는 Cloudflare의 `CF_PAGES_URL`). 증거(로컬 운영 빌드): `pnpm build`·`lint`·`format:check` 통과, 3가지 환경(로컬·Preview·운영)의 빌드 결과에서 canonical·`og:url`·`og:image` 주소 확인, Chromium·WebKit에서 메타 태그가 들어갔고 콘솔 오류·실패한 요청 0건(전에는 favicon 404), `robots.txt`는 `text/plain`, Lighthouse 13.5.0 SEO mobile·desktop 100(전: 83). 2026-12-12 사용자가 PR #9 Preview 주소를 카카오톡에 공유해 미리보기(제목·설명·이미지)를 직접 확인했다(문제 없음, 확인한 앱은 카카오톡뿐). 남은 미검증: (1) 카카오톡 외 앱(문자·인스타그램·페이스북 등)의 공유 미리보기는 확인하지 않았다. (2) Cloudflare Preview 확인은 끝났다: PR #9 Preview에서 canonical·`og:url`·`og:image`에 그 배포 주소가 들어갔고, `og-image.png`·`favicon.png`는 200 `image/png`, `robots.txt`는 `text/plain`이며 `x-robots-tag: noindex`가 붙는다(Cloudflare가 Preview에 붙임). (3) 운영 주소는 아직 배포 전(404)이라 운영에서 `x-robots-tag: noindex`가 없는지, `og:image`가 열리는지는 D27에서 확인한다. (4) 이전 기록의 Lighthouse는 13.7.0, 이번은 로컬에 있던 13.5.0이라 버전이 다르다.

## Phase 9. QA & Deployment

| ID | 상태 | 선행 | 작업 범위 | 요구사항 | 테스트 | Acceptance Criteria |
| --- | --- | --- | --- | --- | --- | --- |
| D24 | IN PROGRESS | D23 | E2E/기기 | FR02 FR03 FR04 FR05 NFR01 NFR06 | T02 T03 T04 T05 T12 | 지정 viewport 및 실제 기기 검증 결과 기록 |
| D25 | DONE | D24 | 접근성/성능 | NFR02 NFR03 | T12 | Emil Design으로 개선한 모션·인터랙션 확인, Web Design Guidelines 접근성·UX 검토, 실제 브라우저 및 Lighthouse 결과 기록 |
| D26 | IN PROGRESS | D25 | 데이터 통합 QA | FR07 FR08 FR09 FR10 FR11 FR12 NFR05 NFR08 | T07 T07.a T07.b T08 T09 T09.c T10 T10.a T14 | 실제 연동/PII/무료 권한/정합성 및 삭제 검증 |
| D27 | IN PROGRESS | D26 | 배포/smoke | NFR04 NFR05 NFR06 NFR07 NFR08 | T10 T12 T13 T14 T14.a | HTTPS/운영 상태/직접 링크, 처리방침 시행일(배포일) 기재, [개인정보 차단 조건](PRIVACY_REVIEW.md#미해결-차단-조건-실제-수집-전) 해결 확인 후 실제 신청을 여는 배포 승인 및 smoke(공식 실험 집계 제외) |

### 미완료 작업의 현재 상태 (2026-12-13)

| ID | 확인된 내용 | 남은 확인 또는 결정 |
| --- | --- | --- |
| D06 | Beta API와 대시보드의 순방문자 9명 일치, 운영 API 시험 조회 성공 | 나머지 AC와 증거 대조 |
| D16 | 고정 버튼과 팝업 열기·닫기 임시 검증 | 자동 검증 파일은 사용자 결정으로 만들지 않음. AC 처리 결정 필요 |
| D19 | Beta 분석 이벤트 검증, 운영 사이트에서 GA 및 Amplitude 네트워크 요청 발생 확인 | 운영 이벤트의 실제 수신·대상과 새 UTM 원본 값 보존 방식 배포·검증. 요청 발생만으로 수신 성공을 뜻하지 않음 |
| D21 | Beta 동일 cutoff 비교 및 운영 API 인증 확인 | 운영 첫날 데이터의 API·대시보드 반영 확인 |
| D24 | 모의 viewport 점검과 Beta 폼 검증 일부 수행 | 남은 AC 대조. 실제 iPhone·Android는 사용자 결정으로 제외 |
| D26 | Beta 삭제·집계·테스트 제외, 운영 API 인증과 가상 제출 저장 확인 | 운영 첫날 집계 확인, 남은 AC 대조 |
| D27 | 운영 HTTPS 배포, 랜딩 Hero 팝업 및 직접 링크의 가상 제출·저장 확인 | 랜딩 팝업 제출·분석 수신 등 나머지 smoke와 AC 대조 |

2026-12-13 운영 저장 검증: 가상 신청 1건(경희대학교, 테스트 전화번호 010-0000-0000)을 운영 Tally 직접 링크로 제출해 완료 화면을 확인했다. 운영 원본 시트와 `valid_signups`에서 해당 번호가 각각 1건 검색됐고, Tally 응답과 원본 행 삭제 후 정제를 다시 실행하자 `valid_signups`에서 0건이었다. Tally 목록에서도 0건이다. Tally 휴지통과 Sheets 버전 기록에는 삭제 데이터가 남을 수 있다. 랜딩 팝업을 통한 제출 자체와 제출 ID별 대조는 이 시험 범위에 포함하지 않았다.

2026-12-13 운영 유입 설정 작업: 사용자가 인스타그램 광고·프로필, 당근 광고·게시물, 네이버 블로그, 에브리타임, 네이버·구글 검색 분리를 결정했다. 이어 미등록 출처의 유실을 피하도록 운영 UTM을 허용 목록이나 형식 검사 없이 그대로 보존하기로 결정했다. 값이 없을 때만 unknown이며, UTM의 개인정보도 그대로 전달될 수 있다. 검색 주소가 전달되지 않는 검색 방문은 unknown이다. 이 변경은 아직 운영에 배포되지 않았으며 실제 유입 검증도 남아 있다.

2026-12-13 완료 기준 대조: D07의 조기 검토·차단 조건 기록은 [개인정보 검토](PRIVACY_REVIEW.md)에 있고, 법률 전문가 확인 없는 출시 결정과 미확인 사항을 보존해 DONE으로 갱신했다. D17의 질문·필수값·재신청·실제 저장은 위 Beta 검증과 운영 직접 링크 검증을 근거로 DONE이다. D20의 fixture·기간 분리·텍스트 안전성은 위 단위 및 Beta 검증을 근거로 DONE이다. 운영 팝업 제출과 공식 실험 집계 검증은 각각 D27과 D26·D21에 남는다.

### D25 검증 기록 (2026-12-12)

원격 `dev`와 동일한 `1e56759`의 로컬 프로덕션 빌드를 사용했다. 폼 ID와 분석 ID 없이 랜딩 및 `/privacy`를 확인했다. 타입 검사·빌드·lint·format 검사, Vitest 42건 및 Playwright 반응형 스모크 16건이 통과했다.

- **T12 · 키보드와 대비.** 격리 headless Chromium 159 및 WebKit 27.2에서 390·1440px 랜딩의 Hero 신청 버튼에 키보드로 진입(Chromium `Tab`, WebKit `Option+Tab`)해 3px 포커스 표시, Enter로 수집 전 안내 열기, Escape로 닫기를 확인했다. 푸터 처리방침 링크의 3px 표시 및 Enter 이동도 확인했다. 너비 390px, 높이 250·320·390·568px에서 키보드로 도달한 버튼·링크의 중심이 고정 CTA에 가려지는 경우는 없었다. axe-core 4.13.0은 두 엔진·두 너비의 랜딩과 처리방침 8조합에서 위반 0건이었다. 토큰 기준 흰색 CTA 글자와 기본·hover 배경은 각각 4.55:1·5.90:1, 보조 글자와 흰색·밴드 배경은 각각 6.41:1·5.93:1이다.
- **T12 · Emil Design.** 두 엔진에서 버튼 눌림 배율 0.97, Hero 알림 3개의 일회성 600ms 등장 및 순차 지연(400·640·880ms), 고정 CTA의 250ms 등장 및 하단 본문 CTA가 화면에 들어왔을 때 숨김을 확인했다. 코드상 고정 CTA 퇴장 200ms이고 전환 속성을 명시한다. `prefers-reduced-motion: reduce`에서 Hero 애니메이션과 신청 버튼·고정 CTA 전환이 제거되는 것을 확인했다. 버튼 눌림 배율도 코드에서 1로 지정한다.
- **T12 · Web Design Guidelines.** 버튼·링크의 기본 요소 사용, 두 페이지의 본문 랜드마크, 이미지의 대체 텍스트 속성·크기 및 아래쪽 이미지의 지연 로딩을 검토했다. 남은 항목은 랜딩과 처리방침의 본문 건너뛰기 링크([App.tsx](../../src/App.tsx#L18), [PrivacyPage.tsx](../../src/privacy/PrivacyPage.tsx#L64)), 고정 CTA의 safe-area 하단 여백([StickyCTA.tsx](../../src/components/layout/StickyCTA.tsx#L56)), Hero 로고 요청의 높은 우선순위와 초기 HTML에서의 발견 가능성([Hero.tsx](../../src/sections/Hero.tsx#L36))이다. [Vercel Web Interface Guidelines](https://github.com/vercel-labs/web-interface-guidelines/blob/main/command.md)
- **T12 · Lighthouse 13.5.0.** 임시 프로필 Headless Chrome 158로 로컬 랜딩을 측정했다. 모바일 2회 모두 성능 73, 접근성 100, LCP 4.9초, FCP 3.9초, TBT 10ms, CLS 0이었다. 데스크톱 1회는 성능 98, 접근성 100, LCP 1.0초였다. 모바일 성능 90 목표 미달은 TEST_PLAN상 단독 차단 사유가 아니다. Lighthouse가 LCP 요소로 Hero 로고를 지목했고, 첫 측정에서 렌더링 차단 CSS 및 폰트 요청 14개(전송 약 300kB)를 확인했다. 운영 배포 성능은 D27에서 다시 측정한다.
- **검증 범위.** 설치형 Safari와 화면 읽기 프로그램, 실제 Tally 내부 키보드 탐색·focus trap, 배포 환경 Lighthouse는 이번 측정 범위 밖이다. D24에서 전달받은 모의 16건과 Beta Tally 1건은 별도 결과이며 실제 iPhone·Android는 사용자 결정으로 제외했다. Sheets 대조는 아래 D26 기록을 참조한다.

### D26 부분 검증 (2026-12-13)

- **T05.a · Beta Tally → Sheets.** 로그인된 Chrome에서 Beta 폼의 Submissions를 열고 Integrations에 연결된 Beta 시트로 이동했다. Tally 목록의 12월 12일 16:56 가상 응답은 연결된 원본 `시트1`의 16행에 1건 있었다(`D24 QA 가상대학교` 검색 1/1). 기타 대학명, 학적, 필수 동의 두 항목, `first_utm_*` 4개 `unknown`, `cta_source=hero`를 대조했다. 제출 ID의 상세 비교 결과는 아래 기록을 참조한다.
- **T08 · 실제 테스트 데이터 제외 수정 및 재검증.** Beta `valid_signups` 16행의 D24 가상 신청은 처음에 `is_test=false`로 분류됐다. Beta `config`의 비어 있던 `test_submission_ids`(B10)에 해당 가상 제출 ID를 등록하고 신청 정제 및 대시보드 갱신을 실행했다. 같은 행에서 `is_test=true`, `invalid_reason=test`, 유효 응답·고유 신청자·고유 대학 관심·출시 대상은 모두 false로 확인했다. 정제 전화번호는 `010` 형식이고 삭제 예정은 수집 6개월 후인 2027-06-12 16:56:41 KST다. 갱신 후 Beta 대시보드의 공식 유효 신청자는 2명(2026-12-13 00:00 KST cutoff), 기간 내 실시간 유효 신청자는 2명, 유효 응답은 2건이었다. 갱신 전 대시보드 표시 값은 미측정이다.
- **T05.a · 국내 형식 원본 저장 관찰.** D24의 `+82` 입력은 원본에 `82`로 저장됐고 정제 결과는 `010`이었다. 기존 Beta 가상 제출에서 국내 번호의 선행 `0`이 원본 시트에서 사라진 사례를 확인했다. 사용자는 2026-12-13 원본의 선행 `0` 보존을 요구하지 않고 정제 결과의 정확성을 기준으로 결정했다.
- **T08 · 선행 0 정제 복원.** `10`으로 시작하는 정확히 10자리 값을 `010` 형식으로 복원하도록 수정했다. 가상 데이터에서 기존 `82` 형식과 같은 번호로 중복 제거됐고, 짧거나 긴 값은 유효 전화번호로 분류되지 않았다. Vitest 44건, lint, 형식·타입 검사 통과. Beta Code.gs 저장 후 재열기에서 규칙이 남아 있고 실제 신청 정제 메뉴가 완료되는 것을 확인했다.
- **자동 검증과 기존 실제 검증.** Vitest 42건 재실행 통과. 테스트 번호·제출 ID·유입 제외, 동의·정규화·중복·KST 경계, 보관 기한 우선순위, 분석 콜백 중복 및 실패 격리, cutoff·분모 0·종료 후 집계 규칙을 가상 데이터로 확인했다. GA4·Amplitude Beta 전송 및 Amplitude API·자동 집계의 실제 증거는 위 D19~D21 기록을, Tally와 시트 삭제 및 시트 버전 기록 잔존의 실제 증거는 [D22 개인정보 검토](PRIVACY_REVIEW.md#보관삭제)를 참조한다.
- **T10.a · 삭제 후 집계 재현.** 가상 Tally 행 1개에 실제 `cleanSignups`와 `buildDashboard`를 실행하고 같은 조건에서 원본 행을 뺐다. 실험 도중 cutoff와 종료 cutoff 모두 정제 행·공식 유효 신청자·실시간 유효 신청자가 1→0으로 바뀌었다. 확정 전 재집계는 기대대로다. 당시 종료 cutoff만 고정하면 원본 삭제 후 대시보드가 바뀌는 문제를 발견했고 아래 확정 KPI 보존 수정으로 대응했다. 실제 클라우드 행 삭제는 이 재현에서 수행하지 않았다.
- **T09.a · 공식 Amplitude MCP.** OAuth 연결로 Starter 조직의 `default` 프로젝트(921955)를 조회할 수 있었다. 2026-11-29~12-12 구간의 필터 없는 `page_view` 기간 전체 고유 사용자 값은 9명이었다. Beta 대시보드의 2026-12-13 00:00 KST cutoff 순방문자도 9명으로 일치했다. Beta Apps Script REST 전체 갱신을 직접 실행해 완료와 마지막 성공 시각 11:45:58 KST를 확인했다. 현재 코드의 14일 전체 갱신은 채널 2중 그룹을 포함해 20회 순차 요청을 보내므로, 이 Beta 실행에서 필요한 권한과 1회 실행량을 확인했다. 프로젝트 ID의 독립 대조 및 다른 워크로드와 합친 프로젝트별 한도는 미검증이다. [Amplitude Dashboard REST API 한도](https://www.amplitude.com/docs/apis/analytics/dashboard-rest#rate-limits)
- **T10.a · 확정 익명 KPI 보존 수정.** Apps Script에 검토한 전체 기간의 KPI를 `final_experiment_results`에 값으로 한 번만 저장하는 메뉴를 추가했다. 종료 전, 종료 cutoff 불일치, 대시보드 오류가 있으면 확정을 거부한다. 전화번호·제출 ID·대학·유입 그룹은 포함하지 않는다. 로컬 Apps Script 모의 시트에서 확정 1명 → 신청 삭제 후 대시보드 0명 → 확정 탭 1명 유지 및 재확정 거부를 확인했다. Vitest 44건, lint, 타입 검사가 통과했다. Beta Code.gs에 적용했다. 실제 Sheets에서 날짜 자동 변환으로 첫 확정이 실패해 대시보드 cutoff 셀을 텍스트로 쓰도록 수정했다. ego lite에서 정제 갱신 후 확정 메뉴를 실행해 14:50:25 KST의 확정 탭 값(순방문자 9명, 유효 신청자 2명, 전환율 약 22.22%)을 확인했다. 실제 Beta에서 정제 재갱신 뒤 확정 탭의 모든 값이 동일했고, 재확정은 거부됐다. [확정 절차](../../apps-script/README.md#실험-kpi-확정)
- **T05.a · 제출 ID 일치.** ego lite에서 D24 가상 응답 상세를 열자 Tally 관리자 화면이 원본 시트 A16과 같은 제출 ID로 응답 상세를 요청했다. 앞선 시각·유입값 대조에 더해 식별자 일치를 확인했다.
- **T07.b · 로컬 SDK 요청 검사 통과.** 가상 키로 활성화한 로컬 빌드에서 실제 GA4·Amplitude SDK가 구성한 요청을 전송 직전에 가로챘다. 두 SDK 모두 `page_view`, 클릭, 폼 열기, 성공, 닫기를 1회씩 구성했고 같은 제출 콜백 2회는 성공 1회였다. 가상 전화번호, 응답 내용, 제출 ID가 URL·본문에 없었고, 별도 실행에서 referrer URL에 넣은 가상 값도 첫 4개 이벤트 요청에 없었다. Amplitude 압축 본문을 해제해 확인했다. Tally 콜백 및 수집 서버 응답은 모의이며, 이번 실행으로 실제 Beta 계정 수신이나 운영 요청의 전체 헤더를 검증한 것은 아니다.
- **D27 선행 개인정보 전송 검사.** D27 전용 브랜치 `65ab981` 기록에 따르면 `ff7abfd` 로컬 운영·Beta 빌드와 실제 Beta 분석 키 및 가상 제출을 사용해 GA4·Amplitude·GTM·Tally 요청의 주소·헤더·본문을 검사했고 가상 개인정보가 발견되지 않았다. 이 결과는 해당 코드·Beta 설정의 증거다.
- **운영 폼·시트 확인.** 운영 Tally 관리자에서 운영 폼이 Google Sheets에 연결된 것을 확인했고, 연결된 운영 시트 공유 버튼은 `나에게만 공개`로 표시됐다. 운영 시트에는 `시트1`만 보였고 `valid_signups`·`analytics_metrics`·`dashboard`는 확인되지 않았다. 운영 Apps Script 설치와 실제 집계 검증은 미완료다. Tally 멤버의 상세 권한 목록은 확인하지 못했다.
- **운영 Apps Script 초기화.** 위 확인 이후 운영 시트에 연결된 빈 Apps Script에 저장소의 스크립트를 설치하고 사용자의 Google 권한 승인 후 `setupSheets`를 실행했다. `config`, `ad_spend`, `valid_signups`, `analytics_metrics`, `dashboard` 탭 생성과 운영 시트의 신청 정제 메뉴 정상 완료를 확인했다. 초기 설치는 매시간 정제와 매일 전체 갱신 트리거를 생성한다. 초기화 당시 실험 시각과 Amplitude 비밀 설정은 미설정이었고 실제 분석 집계는 미검증이었다. 이후 실험 기간 설정은 아래 기록을 따른다.
- **공식 실험 기간 및 운영 연결.** 사용자가 2026-12-13에 다음 날 시작을 결정해 운영 시트 `config`에 2026-12-14 00:00부터 2026-12-28 00:00까지 KST로 설정하고 저장값을 확인했다. 운영 Amplitude 키는 사용자가 Apps Script에 직접 설정했고, 실제 Event Segmentation 시험 조회와 응답 해석에 성공했다. 시험 조회는 공식 집계에 쓰지 않았으며 임시 스크립트는 삭제했다. 사용자의 공개 요청으로 운영 Tally 폼을 열었고, 사용자가 Production 폼 ID를 설정한 뒤 Cloudflare 운영 `main` 160a63a를 재배포했다. 재배포 성공 후 운영 랜딩 Hero 버튼에서 운영 폼 `kbYK5R` 팝업과 입력 화면을 확인했다. 실제 제출과 첫 실험일의 대시보드 집계는 아직 확인하지 않았다.
- **운영 폼 설정 추가 확인.** 운영 Tally 관리 화면에서 `Closed`, 언어 `Korean`, `Close form` 켜짐과 `Save answers for later` 꺼짐을 확인했다. Tally 조직 사용자 조회에는 1명만 반환됐다. 응답에 역할 필드는 없어 멤버별 상세 역할은 미확인이다.

2026-12-12 D24 검증 (fetch로 확인한 `origin/dev` `1e56759` 기반):

- T02·T03·T04 및 T12의 닫기 후 포커스: Playwright 1.65.1 headless Chromium·WebKit에서 지정 viewport 8개씩 총 16개 통과. 320×568, 390×844, 768×1024, 1440×900 및 767·768·1023·1024×900에서 랜딩 응답, 본문 6개 구역 제목, 가로 넘침, Hero·고정·하단 CTA, 고정 버튼 전환, 팝업 열기 → 모의 제출·완료 → 닫기 → 포커스 복귀, 새로고침 후 재신청을 확인했다. `pnpm test:e2e --workers=2`로 재현한다. 가상 폼 ID를 빌드에 주입하고 Tally 스크립트를 모킹했으며 외부 요청을 차단했다.
- T05·T05.a 실제 Beta Tally: Chromium headless 390×844 터치 컨텍스트에서 로컬 빌드의 Hero CTA를 눌러 시험 폼을 열었다. 빈 제출의 필수값 오류, 기타 선택 후 대학교 이름 노출, 잘못된 전화번호 형식 차단, 개인정보 동의만 체크한 제출의 차단을 확인했다. 자동으로 채워지는 `+82` 뒤에 저장소의 가상 번호를 입력하고 두 필수 체크박스를 선택한 뒤 1건을 제출했다. 실제 폼 프레임 본문에서 “양식이 제출되었습니다”와 “신청이 완료되었어요!”를 확인했다. 완료 문구의 정확 일치 locator에는 시간 초과가 있었고, 이 결과는 같은 프레임의 본문 출력에 근거한다. 별도의 Tally 응답 목록 및 비공개 Beta Sheets를 조회할 인증 수단이 없어 이번 제출 행, 선행 0 및 hidden field 매핑을 확인하지 못했다. 실제 폼에서의 닫기·재신청은 이번 실행에서 미검증이다.
- T04·T12 실제 Beta 팝업 추가 확인: 1440×900에서 설치된 Chrome 158과 Playwright WebKit 27.2를 각각 격리 headless로 실행했다. Hero CTA를 Enter로 눌러 실제 폼 열기 → 팝업 바깥 클릭으로 닫기 → Hero CTA로 포커스 복귀 → Enter로 다시 열기를 두 브라우저에서 확인했다. 추가 제출은 하지 않았다.
- T12 실제 기기: iOS 연결 목록은 전부 `unavailable`, Android ADB에는 에뮬레이터만 연결되어 있었다. 실제 iOS Safari·Android Chrome의 키보드·safe area·focus는 미검증이다. 설치된 데스크톱 Safari는 격리 headless Playwright 환경에서 실행할 수 없어 WebKit 엔진 결과를 기록했다.
- `typecheck`, `lint`, `format:check`, 단위 테스트 42개 통과.
- 사용자 결정: iPhone·Android 실기기 확인은 이번 D24의 후속 작업에서 제외하고 D25로 진행한다. Beta Sheets 대조는 미검증으로 남긴다.

2026-12-13 사용자 결정(D27 순서 변경): D26을 다 마치기 전에 개인정보 전송 검사만 먼저 하고, 신청을 닫은 채 사이트를 공개한다. 신청 열기와 D26은 그대로 남는다.

2026-12-13 D27 일부 진행(공개 전 개인정보 전송 검사, `origin/dev` `ff7abfd`): beta GA4·Amplitude 키와 가상 데이터로 로컬 빌드 2종(운영과 같은 `CF_PAGES_BRANCH=main` 빌드, beta 빌드)을 ego-browser에서 열고 실제 네트워크 요청의 주소·헤더·본문을 검사했다. 주소 query·UTM·hash·referrer에 넣은 가짜 전화번호·메일·이름, 시험 폼(vXYp20)에 입력해 제출한 가짜 전화번호·대학교·학적, 제출 ID, 응답자 ID가 GA4·Amplitude·Google Tag Manager·Tally 요청에서 발견되지 않았다. 확인한 상황은 첫 방문, 신청 창 열기·제출·닫기, 처리방침에서 첫 화면으로 이동, 스크립트 차단(`signup_error`), 창 떠남 신호(모의)다. 이 검사는 T07·T07.b·T10의 네트워크 항목 일부이며 D26 전체가 아니다. 실제 휴대폰, 실제 Safari·Firefox, 제출 뒤 시험 Sheets 행 대조는 이번에 확인하지 않았다. 처리방침 시행일은 2026년 12월 13일로 적었다. 신청은 열지 않았으므로 D27은 끝나지 않았다.

2026-12-13 D27 일부 진행(신청을 닫은 채 운영 공개, [PR #17](https://github.com/yun-coco/dungji-bbugguk/pull/17), main `160a63a`): Cloudflare Production 환경변수에 GA4 측정 ID와 Amplitude 운영 API 키를 넣고 운영 자동 배포를 켰다. Preview 설정은 바꾸지 않았고 `VITE_TALLY_FORM_ID`는 운영에 넣지 않았다. `https://dungji-bbugguk.pages.dev` 확인 결과:

- `/`·`/privacy`·`og-image.png`·`favicon.png`·`apple-touch-icon.png`·`robots.txt` 200, `http`는 `https`로 301. `x-robots-tag`와 robots 메타 없음. canonical·`og:url`·`og:image`는 운영 주소.
- ego-browser(Chromium) 1440×900·390×844에서 가로 넘침·깨진 이미지·콘솔 오류·4xx 이상 응답 없음. 처리방침에 시행일과 인터뷰 항목이 보인다.
- Hero 버튼(두 화면 크기)과 390×844의 고정·맨 아래 버튼은 "아직 신청을 받고 있지 않습니다" 안내를 보이고 Tally 요소를 만들지 않는다. `https://tally.so/r/kbYK5R`는 닫힌 양식 안내만 보이고 입력칸이 없다.
- 운영 GA4(속성 569411154) 실시간 활성 사용자와 Amplitude(프로젝트 932589) 수집 수량이 도착했다. 방문 요청에 넣은 가짜 전화번호·메일은 GA4·Amplitude·Google Tag Manager 요청에 없었다. 운영에서는 `page_view`만 확인했다. 이 확인 방문은 운영 기록에 남아 있으며 공식 실험 시작 전이다.
- Lighthouse 13.5.0 mobile 1회: 성능 85(목표 90 미달, LCP 3.7초), 접근성 100, 권장사항 100, SEO 100.
- 신청을 닫은 동안에는 버튼을 눌러도 `cta_click`을 보내지 않는다(`SignupProvider`가 폼 ID가 없으면 바로 끝낸다).
- 미검증: 실제 휴대폰, 실제 Safari·Firefox, 운영 주소의 카카오톡 공유 미리보기, 운영 시트 Apps Script, D25, D26.

2026-12-13 신청 폼 연고 지역 선택 항목 추가(사용자 승인 작업, 선택지가 많아 드롭다운 대신 짧은 답으로 결정): [PRD](PRD.md)·[디자인 명세](DESIGN_SPEC.md#신청-폼)·처리방침·`apps-script/signups.js`에 반영했다. 시험 폼(vXYp20)에 항목을 더해 게시했고, 가상 신청 2건(빈 값, "전남 순천시")이 완료 화면까지 가고 Tally 응답 목록과 시험 시트의 `연고 지역` 열에 저장됨을 확인했다. 시험 시트의 제목 행과 같은 두 행을 정리 코드에 로컬로 넣어 `home_region`이 옮겨지고 유효함을 확인했다(시트에 붙인 Apps Script는 실행·교체하지 않음). 같은 날 사용자 승인으로 열려 있는 운영 폼 kbYK5R에도 항목을 더해 게시했고(편집 중이던 안내·완료 문구 변경도 함께 게시), 공개 화면에서 선택 입력·위치·설명을 확인했다. 운영에는 가상 제출을 하지 않았다. 처리방침은 [PR #22](https://github.com/yun-coco/dungji-bbugguk/pull/22)로 `main`에 합쳐 배포했고 운영 `/privacy` 번들에서 "연고 지역"을 확인했다. 남은 것: 운영 시트의 `연고 지역` 열 확인과 운영 시트 Apps Script 교체(따로 승인). 운영에서는 폼에 항목을 먼저 더해 시트에 `연고 지역` 열이 생긴 뒤 스크립트를 바꾼다(열이 없으면 정리가 "필요한 열이 없습니다"로 멈춘다). 대시보드의 지역별 집계는 만들지 않았다. 같은 날 사용자 선택으로 설명에 "시·군까지만 적어 주세요 (예: 전남 순천시)"를 더해 시험 폼을 다시 게시하고 공개 화면에서 확인했다(추가 제출 없음). PRD의 참고 지역 목록은 승인된 6곳을 더해 62곳이다.

Phase 2 실패 시 영향/대안 승인 전 관련 구현 금지. 개인정보 검토는 Phase 2부터 병행. Phase 3 선택 전 Phase 4 금지. Phase 4–5는 선택한 스킬을 적용하며 Phase 5 전체 페이지를 승인받은 후 Emil Design으로 필요한 디테일을 개선한다. Phase 9에서 Web Design Guidelines 최종 검토 결과를 기록한다. Phase 9 완료 후 STEP5 홍보는 별도 확정. 공식 집계 도구와 KST 기간은 실험 시작 전 고정. STEP5 운영 UTM 승인과 공식 실험 시작은 별도 게이트이며 D27에서 시작하지 않는다. D27은 개인정보 차단 조건이 모두 해결된 뒤 정식 배포와 함께 실제 신청을 연다(2026-12-05 사용자 결정).

나중에 할 일(2026-12-10 사용자 요청): 폴더 구조(folder structure) 문서 파일 추가.

## AC 검증 증거 및 추적성
각 행의 AC를 연결된 테스트의 구체적인 기대 결과와 대조한다. D01/D08/D09는 조사·시안·승인 기록, D02–04는 실행 로그/CI 설정, D10–15는 승인 시안·선택 스킬 적용·전체 페이지 승인 및 UI 검증, D25는 Emil Design 개선 내역과 Web Design Guidelines 검토 기록, D05–07은 실제 PoC/법적 검토 증거가 필요하다. D19는 T06.a/T07.a/b, D20은 T08/T10.a, D21은 T09.a/b/c, D22는 T10.a(삭제·기한 항목, 집계 영향 항목은 D26), D26은 실제 통합 결과, D27은 T14.a 및 배포 증거를 기록한다. 각 AC별 증거 경로·결과·미검증 사유를 PR에 남기고 TASKS 상태를 갱신한다. ID 존재만으로 통과 처리하지 않는다. 요구사항별 역방향 추적은 아래 표를 참조한다.

| 요구사항 | 관련 Task | 직접 검증 ID |
| --- | --- | --- |
| FR01 | D08, D09, D10, D12, D13, D14, D15 | T01 |
| FR02 | D11, D12, D13, D14, D15, D24 | T01, T02 |
| FR03 | D16, D24 | T03 |
| FR04 | D05, D17, D24 | T04, T05, T05.a |
| FR05 | D05, D17, D24 | T04, T05.a |
| FR06 | D05, D19 | T06, T06.a, T09.b |
| FR07 | D06, D19, D26 | T07, T07.a, T07.b |
| FR08 | D07, D22, D26 | T10, T10.a |
| FR09 | D05, D17, D20, D26 | T05, T05.a |
| FR10 | D20, D26 | T08, T10.a |
| FR11 | D06, D21, D26 | T09, T09.a, T09.b, T09.c |
| FR12 | D06, D21, D26 | T09, T09.a, T09.b, T09.c |
| FR13 | D23 | T11 |
| NFR01 | D11, D24 | T02 |
| NFR02 | D10, D11, D25 | T12 |
| NFR03 | D25 | T12 |
| NFR04 | D05, D18, D27 | T05.a, T07.a, T13 |
| NFR05 | D04, D05, D07, D19, D20, D22, D26, D27 | T05.a, T06.a, T07.b, T10, T10.a |
| NFR06 | D24, D27 | T12 |
| NFR07 | D01, D02, D03, D04, D27 | T14, T14.a |
| NFR08 | D06, D26, D27 | T09.a, T09.b, T14, T14.a |
