# 신청 정제·대시보드 Apps Script (D20·D21)

Tally 응답 시트에 붙여 쓰는 작은 프로그램이다. 계산 규칙은 [TECH_SPEC](../docs/landing-page/TECH_SPEC.md)의 Sheets 절을 따른다.

| 파일 | 하는 일 |
| --- | --- |
| `common.js` | 시각(KST)·안전한 칸 값 등 공통 함수 |
| `config.js` | `config` 탭 읽기(실험 기간, 테스트 제외 목록, 대학 별칭) |
| `signups.js` | 원본 탭 → `valid_signups` 정제 |
| `metrics.js` | Amplitude 조회 계획과 응답 → `analytics_metrics` |
| `dashboard.js` | `dashboard` 탭 내용 |
| `main.js` | 시트 읽기·쓰기, 메뉴, 자동 실행, Amplitude 호출(Apps Script 전용) |

`main.js`를 뺀 파일은 순수 함수라 `pnpm test`가 가짜 데이터로 시험한다(`apps-script/tests`).

## 설치

1. 응답 시트에서 확장 프로그램 → Apps Script를 연다.
2. `appsscript.json`(프로젝트 설정에서 "매니페스트 표시")과 `.js` 파일들을 같은 이름의 `.gs` 파일로 붙여 넣는다.
3. 프로젝트 설정 → 스크립트 속성에 `AMPLITUDE_API_KEY`, `AMPLITUDE_SECRET_KEY`를 직접 넣는다. 저장소나 시트 칸에는 넣지 않는다.
4. 시트를 새로 열고 메뉴 둥지뻐꾹 → "처음 설치"를 한 번 실행해 권한을 허락한다. `config`, `ad_spend`, `valid_signups`, `analytics_metrics`, `dashboard` 탭과 자동 실행(매시간 정제, 매일 9시 KST 전체)이 생긴다.
5. `config` 탭에 실험 시작·종료(KST 0시, `YYYY-MM-DD HH:mm`)와 테스트 번호를 적고 "전체 새로고침"을 누른다.

분석 집계가 실패하면 `analytics_metrics`는 이전 성공 값을 그대로 두고, `dashboard` 위쪽에 마지막 오류 시각과 내용을 보여 준다.

## 실험 KPI 확정

실험 종료 후 전체 새로고침을 실행하고, 종료 시각 기준의 분석 집계와 Tally·Sheets 신청 수를 대조한다. 검토가 끝나면 둥지뻐꾹 메뉴에서 **검토한 익명 실험 KPI 확정**을 실행한다.

`final_experiment_results`에는 실험 기간·확정 시각과 전체 순방문자·유효 신청자·전환율·광고비·진행일만 값으로 저장된다. 행 단위 신청 정보와 대학·유입별 집계는 수록하지 않는다. 이후 신청 삭제와 새로고침은 실시간 대시보드에 반영되며 확정 탭은 스크립트에서 덮어쓰지 않는다.
