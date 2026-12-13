# 테스트 계획 v1.2

선택적 TDD: 순수 로직 및 상태/분석 먼저 실패 테스트, 구현, 리팩터. UI 픽셀 단위 테스트 및 커버리지 수치 강제 없음. Vitest colocated, RTL 필요시, Playwright Chromium·WebKit mocked E2E + 실제 통합 QA. 실제 외부 서비스는 CI에서 가상 데이터/모킹, 운영 데이터 금지.

| ID  | 요구사항    | 검증                                                                                    |
|:----|:------------|:----------------------------------------------------------------------------------------|
| T01 | FR01/02     | 승인 카피, 섹션 순서, 목업, 디자인 수동 QA                                              |
| T02 | FR02/NFR01  | 모든 viewport overflow/주요 콘텐츠/CTA 가시성 자동화                                    |
| T03 | FR03        | Hero/하단 보이면 sticky 숨김, 폼 open 숨김, close 복귀                                  |
| T04 | FR04/05     | CTA→popup→submit→완료→close→재신청, reload 후 CTA 유지                                  |
| T05 | FR04/09     | 실제 Tally 필수값/형식/기타/동의/Sheets 매핑/모바일 키보드                              |
| T06 | FR06        | first touch 유지, unknown, CTA 위치, hidden fields                                      |
| T07 | FR07        | dual SDK, 실패 격리, page_view 중복 방지, 동일 callback 1회, 정상 두 제출 2회, PII 금지 |
| T08 | FR10        | 유효성/중복/대학 alias/학적 및 채널 최초값                                              |
| T09 | FR11/12     | 실제 API 권한/기간 고유/group by/KST/cutoff/실패 보존/분모0                             |
| T10 | FR08/NFR05  | 법적 검토, 실제 네트워크 PII 점검, 비밀키/접근/삭제 정책                                |
| T11 | FR13        | 초기 HTML metadata, 공유 preview, robots                                                |
| T12 | NFR02/03/06 | 키보드/focus/대비/reduced motion, Lighthouse, 실제 브라우저                             |
| T13 | NFR04       | SDK/폼 로드 실패, fallback 및 분석 누락 표시                                            |
| T14 | NFR07/08    | CI, 무료 플랜, production smoke                                                         |

## 반응형 자동화 필수

320×568, 390×844, 768×1024, 1440×900 및 breakpoint 767/768, 1023/1024. 가로 overflow 없음, 주요 콘텐츠 표시, CTA 클릭, sticky 전환, mocked popup open/close, 완료 후 재신청 및 reload. desktop/mobile 핵심 흐름. 실제 Chrome/Safari/iOS Safari/Android Chrome 기기 가용성 확인, 실제 Tally keyboard/safe area/focus. 디자인 Phase별 screenshot 검토, 모든 task screenshot 불필요. 시각 회귀 자동화는 이번 개발 범위에서 제외한다.

## 디자인 단계별 검증

- 시안 비교: 스킬별 실행 환경과 버전을 기록하고 Hero·Problem 두 시안을 같은 승인 카피와 레이아웃으로 비교한다. 독립 제작과 사용자 선택·승인 증거를 남긴다.
- 전체 페이지: 토큰과 전체 섹션에 선택한 스킬의 시안을 적용했는지 확인하고 사용자 승인을 기록한다. 이후 기능 연동에서 승인된 디자인이 유지되는지 확인한다.
- 디테일 및 최종 QA: Emil Design으로 개선한 모션·인터랙션을 검토하고 reduced motion과 키보드 사용을 확인한다. Web Design Guidelines로 접근성·UX를 검토하고 실제 브라우저 확인 결과와 미해결 항목을 기록한다.

## 데이터 fixture

같은 브라우저 2일 방문 고유1; CTA 3회 고유1; 동일 전화번호 동일 대학 2회 신청자1 관심1; 동일 번호 다른 대학 신청자1 관심2; 정상 제출 이벤트2; 중복 callback1; Instagram 최초→Everytime 재방문 Instagram 유지; UTM 없음 unknown; 테스트 제외; KST 자정; API 실패 이전값 유지; 분모0 공란; cutoff 일치; 늦게 반영된 이벤트 재집계; Tally/Sheets 대조. 전화번호는 가상 데이터만.

## 완료 기준

Task: AC 충족, 관련 테스트/type/lint, TASKS 상태 갱신. Phase: PR/CI/preview/필요한 시각 QA/사용자 승인. Project: 실제 연동 및 데이터 검증, 개인정보 적법성, 디자인 승인, 모바일 신청, HTTPS/production smoke, 배포 승인. 공식 실험 시작은 STEP5 운영 설정 확정 후 별도 승인. Lighthouse mobile90 목표 미달만으로 차단하지 않음. 핵심 오류는 차단한다. 경미한 디자인 오류, 보조 분석 이벤트 누락 또는 보조 보고 수동 대안을 허용해 배포하려면 사용자 승인을 받는다. 실제 기기/계정 미확보 시 미검증 명시.

## 추가 검증 (기존 테스트 ID 확장)

| ID | 추가 검증 및 기대 결과 |
| --- | --- |
| T05 | 활성화 전 운영 폼 직접 링크도 수집 불가, 종료 후 재신청 정상 저장 |
| T06 | 운영 신규 UTM 보존, 이메일·전화번호 형태 및 과도한 길이의 해당 값만 unknown; 차단 원문 미전송 |
| T07 | 자동 수집 URL/referrer 포함 네트워크 검사, PII 없음 |
| T08 | 시작 시각 포함/종료 시각 제외; 기간 외 동일 번호가 실험 최초값에 영향 없음; 출시 대상에는 포함; 기타 대학 수식 입력이 실행되지 않음 |
| T09 | 종료 후 KPI 불변, 동일 cutoff만 계산, API 실패 snapshot 유지, 지연 데이터 재조회, 최종 익명 snapshot 보존 |
| T10 | 실제 삭제 절차 및 접근 권한 검증, 법적 승인 전 수집 불가 |
| T14 | 운영 상태 전환, 직접 링크 차단, 종료 후 수집 유지, 실제 데이터와 테스트 분리 |

## v1.2 세부 검증 (기존 ID의 하위 케이스)

| 케이스 | 요구사항 | 방법 및 통과 조건 |
| --- | --- | --- |
| T06.a | FR06 NFR05 | 테스트 허용 목록과 운영 값별 형식 검사 분리, 신규 정상 값 보존·이메일/전화번호 형태 및 긴 값 차단, 첫 unknown 유지, 홍보 링크 및 hidden 값 확인 |
| T07.a | FR07 NFR04 | 초기화 지연 중 page_view→CTA→submit, SDK buffering 순서 및 각 1회 전송 확인; 한 SDK 실패에도 다른 SDK와 신청 정상; StrictMode 중복 없음 |
| T07.b | FR07 NFR05 | 실제 네트워크 URL/referrer/자동 속성 검사, 원문 UTM 및 PII 없음, 정상 재신청 2회·중복 callback 1회 |
| T09.a | FR11 FR12 NFR08 | 무료 Amplitude 실제 API 인증·기간 고유·총수·그룹·KST 검증, UI/API 비교 및 한도 기록 |
| T09.b | FR06 FR11 FR12 NFR08 | GA4 custom dimensions 등록 후 실제 조회, Reporting Identity/시간대 고정, page_view 필터, thresholding 등 응답 제한 확인 및 UI 비교 |
| T09.c | FR11 FR12 | 동일 cutoff, prefix 고유, API 실패 시 이전 전체 snapshot, 지연 재조회, 종료 후 제외, 분모0 공란, 익명 확정값 불변 |
| T10.a | FR08 FR10 NFR05 | 서로 다른 날짜 동일 번호 재신청, 이전 레코드 기한 불변, 출시/포기 조건 우선, 원본·복제본 삭제 확인, 확정 전 삭제 영향 및 확정 후 익명 집계 불변 |
| T05.a | FR04 FR05 FR09 NFR04 NFR05 | 승인된 질문 유형·순서 및 제출 카피, 실제 무료 폼 형식/재신청/콜백/hidden/직접 링크/Sheets 텍스트 안전성 및 전화번호 정제 결과 검증 |
| T14.a | NFR07 NFR08 | CI 전 명령 및 무료 한도 확인, 배포(실제 신청 활성화)와 공식 실험 시작 분리, 개인정보 차단 조건 해결 전 수집 차단, 실험 시작 전 신청은 공식 집계 제외 |

T07.a의 buffering 실패 시 승인된 대안 구현 후 재시험. T09.a/b는 각각 실제 계정 검증 결과와 제한을 기록하고 공식 도구 선택 근거를 남긴다. 보조 보고 대안은 승인 필요, 핵심 집계·PII·법적 문제는 차단. 실제 계정 없이 통과 처리 금지. 각 Task AC는 해당 테스트의 실행 결과 또는 문서/승인 증거와 연결한다. 미실행은 미검증으로 기록한다.
