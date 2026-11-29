# 실험 결과 보고서 (템플릿)

## Experiment Overview

-   가설 / KST 시작·종료 / 최종 집계 시각 / 공식 분석 도구:
-   최소100명, 목표20%, 14일, 광고비 최대30,000원:
-   변경 기록 및 연장 여부:

## Key Metrics

| 지표        | 결과   |
|:------------|:-------|
| 순방문자    | 미집계 |
| 유효 신청자 | 미집계 |
| 추정 전환율 | 미집계 |
| 광고비      | 미집계 |

## Acquisition Analysis

채널/creative별 방문자, 신청자, 추정 전환율, paid CPA/방문 비용. 홍보량 및 편향.

## Funnel Analysis

CTA 클릭 전체/고유/위치, 폼 조회/제출 고유, 단계별 비율, Amplitude 순차 퍼널(24h). 이탈 원인은 가설로 기록.

## University Analysis

대학별 관심 건수, 홍보량, 정보 확보 난이도. 상대 수요로 단정 금지.

## Audience Analysis

학적 상태별 신청자. 실제 주거 탐색 여부 미확인.

## Data Quality

동일 cutoff, KST, Tally/Sheets 대조, 중복/테스트 제외, SDK 누락, cross-system 분모/분자 차이, 지연 및 API 오류. 15\~16일차 재집계, 지연 시 보류. 비무작위 표본 및 작은 규모 한계.

## Decision

판정 보류(정합성 오류) / 표본 부족(100 미만) / GO(20% 이상) / ITERATE(10% 이상 20% 미만) / RECONSIDER(10% 미만). 근거:

## Next Actions

GO: MVP 범위, 주거 정보 확보/갱신 비용 및 정확성 검토. ITERATE: 이탈 가설 보완 후 추가 실험. RECONSIDER: 가치/타깃 재검토. 표본 부족: 홍보 개선/별도 연장 기준. 설치·유지·결제·PMF는 별도 검증.

## Learnings

관찰 / 해석 / 한계 / 후속 가설. 개인정보 삭제 일정 및 익명 집계 보존 확인.

## 운영 및 확정 기록

- [PRD](PRD.md)의 기간 경계 / 종료 후 신청 별도 집계 확인:
- 최종 익명 snapshot 위치 및 확정 시각:
- 마지막 성공 cutoff / 지연 데이터 / API 오류 / 제외 사유:
- 개인정보 삭제 예정일 및 담당자:

## v1.2 검증 증거
공식 도구/Reporting Identity(해당 시)/시간대/필터/집계 제한, UI/API 대조 결과, SDK 초기화 누락 가능성, UTM 설정 버전, 배포·활성화 시각, 삭제로 인한 확정 전 집계 영향 및 익명 snapshot 확정 기록. 개인정보 원문은 보고서에 포함하지 않는다.
