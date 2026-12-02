# 디자인 탐색 기록 (D08)

원본: 방향은 [디자인 브리프](../design/DESIGN_BRIEF.md), 카피와 레이아웃은 [디자인 명세](DESIGN_SPEC.md). 이 문서는 D08에서 정리한 방향, 공통 제작 조건, 실행 기록만 담는다. 시각 토큰은 확정하지 않는다.

## 방향: 분위기와 원칙

세 시안에 공통으로 적용한다. 색, 글꼴, 모서리, 꾸밈, 모션은 시안마다 자유롭게 제안한다.

분위기와 지향점은 [디자인 브리프](../design/DESIGN_BRIEF.md)를, 가로 overflow와 접근성 요구사항은 [PRD](PRD.md)의 NFR01·NFR02를 따른다. D08에서 덧붙인 원칙은 아래와 같다.

- 한 화면에서 가장 눈에 띄는 행동은 신청 버튼 하나다.
- 단어 중간 줄바꿈을 피하고 본문 줄 간격은 1.5~1.75를 기준으로 한다.
- 본문 글자 대비 4.5:1 이상.
- 키보드 focus가 보이고, 움직임이 있으면 reduced motion을 존중한다.
- 아이콘은 이모지가 아닌 SVG를 쓴다.
- 모바일을 먼저 설계한다.

### UI/UX Pro Max 검토 (선택 단계)

- 버전 v2.15.0, 커밋 `a242a3e`. 2026-12-02에 저장소에 설치하지 않고 임시 폴더에서 `search.py --design-system`과 `--domain ux`, `--domain product`를 실행했다(Python 3.9.6, 외부 접속 코드 없음 확인).
- 반영: 글자 대비, 본문 줄 간격, 보이는 focus, reduced motion, SVG 아이콘.
- 미반영: 진행 표시가 있는 3단계 퍼널 구성(승인한 섹션 구성과 충돌), 추천 글꼴(영문용이라 한국어에 부적합).
- 추천 색·글꼴 값은 시안이 비슷해지지 않도록 기록하지 않고 시안 작업에 전달하지 않는다.

## 공통 제작 조건

- 범위: Hero와 Problem만. TopBar, 로고, 다른 섹션은 만들지 않는다.
- 카피: `src/constants/landingCopy.ts`를 그대로 가져다 쓴다. 문구 추가·수정·삭제 금지.
- 사진, 외부 이미지, 새 문구를 더하지 않는다. 목업은 알림 카드 2개이며 정적이다.
- 글꼴은 무료로 사용할 수 있는 것만 쓰고 이름·출처·라이선스를 남긴다.
- 신청 버튼은 모양만 만들고 동작을 연결하지 않는다.
- 폭, 여백, 간격, Hero와 Problem의 열 구성: [디자인 명세의 레이아웃 및 상호작용](DESIGN_SPEC.md#레이아웃-및-상호작용).
- 명세에 없어 D08에서 정한 배치: Hero의 출시 준비 안내는 CTA 바로 아래에 둔다. 2열에서는 왼쪽에 글과 CTA, 오른쪽에 목업을 둔다.
- 스킬 규칙과의 우선순위는 [디자인 브리프](../design/DESIGN_BRIEF.md)를 따르고, 지키지 않은 스킬 규칙을 기록한다.

## 실행 환경

| 항목 | 값 |
| --- | --- |
| 에이전트 | Claude Code 2.1.334, 세 시안 동일 모델 `claude-sonnet-5-5` |
| Node / pnpm | 26.13.1 / 12.23.0 |

| 시안 | 스킬 | 버전 | 커밋 | 설치 방식 | 실행 결과 |
| --- | --- | --- | --- | --- | --- |
| A | Frontend Design (anthropics/skills) | plugin 1.1.1 (SKILL.md가 저장소 `6e83444`와 동일) | `6e83444` | 사용자 전역 plugin | 불러오기 성공. 별도 도구 없음. [기록](../../src/concepts/a/NOTES.md) |
| B | Taste Skill (Leonxlnx/taste-skill) | v2.5.1 | `952435f` | 시안 워크트리 `.claude/skills`, 커밋 안 함 | 불러오기·도구 실행 성공. 마감 검사 `gate.mjs`는 **FAIL 6**(미통과). [기록](../../src/concepts/b/NOTES.md) |
| C | Hallmark (nutlope/hallmark) | 2.0.0 | `04977e1` | 시안 워크트리 `.claude/skills`, 커밋 안 함 | 불러오기·도구 실행 성공. `sloplint` 0 FAIL(1 DISMISSED, 1 NOTE), 최종 검토는 같은 세션의 자체 검토. [기록](../../src/concepts/c/NOTES.md) |

## 비교 결과

2026-12-02 기준. 선택과 승인은 D09에서 한다. 주소는 `/concepts/a/`, `/concepts/b/`, `/concepts/c/`이며 `main` 브랜치 production 빌드에는 포함하지 않는다.

| 시안 | 특징 | 글꼴 | D09에서 판단할 점 |
| --- | --- | --- | --- |
| A | 초록 바탕, 뻐꾸기시계 집 목업, 노란 버튼, 말풍선 | Jua, SUIT | 화면을 열 때 새가 한 번 나오는 움직임("목업은 정적"의 해석) |
| B | 흰색·하늘색, 파란 버튼, 둥지 그림, 카드형 Problem | Wanted Sans | Problem에 더한 글자 없는 그림 3개의 허용 여부, 모바일 길이가 가장 김 |
| C | 찢은 색종이 질감, 노란 버튼, 남색 Problem | Jua, Pretendard | 질감과 어두운 Problem 구간의 인상 |

모바일(390px) 비교. 왼쪽부터 A, B, C.

![D08 시안 A, B, C의 모바일 390px 화면](images/d08-compare-mobile.png)

데스크톱(1440px) 비교. 왼쪽부터 A, B, C.

![D08 시안 A, B, C의 데스크톱 1440px 화면](images/d08-compare-desktop.png)

통합 후 확인(Chromium·WebKit, 320/390/767/768/1023/1024/1440px, 세 시안 모두)

- 가로 overflow 없음, `landingCopy.ts` 문구의 누락·추가 없음, 이미지 파일 0개, 콘솔 오류 없음, 모바일 CTA 48px.
- typecheck, lint, format:check, unit, E2E(기존 smoke), build 통과. E2E smoke는 시안 페이지를 검사하지 않는다.
- 독립 제작: 시안별 워크트리·세션. 대화 기록에서 다른 시안의 코드를 읽은 흔적은 발견하지 못했다(빈 자리 파일 이름 목록만 노출).
- 통합 중 발견·수정: Tailwind가 시안 class를 실제 랜딩 CSS에도 넣어 `globals.css`에서 `src/concepts`를 제외했다.

미확인: 실제 휴대폰·실제 Safari·Firefox, 화면 읽기 프로그램, 200% 확대, 성능 측정, CDN 글꼴 실패 시 모습(A만 가로 넘침 확인).

선택 후 검토: 세 시안 모두 외부 CDN 글꼴을 써서 방문자 접속 정보가 CDN 제공자에게 전달된다. 개인정보 검토에서 확인한다. 라이선스는 Jua·SUIT(A 확인), Wanted Sans(B 확인), Pretendard(통합 시 원문 확인) 모두 SIL OFL 1.1이다.
