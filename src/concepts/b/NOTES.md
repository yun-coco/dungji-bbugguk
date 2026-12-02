# D08 시안 B 기록

주소: `/concepts/b/` · 만든 날: 2026-12-02 · 범위: Hero, Problem

## 디자인 방향

- "뻐꾹 하고 알려 주면, 소식이 둥지에 담긴다." 종과 퍼지는 원 아래에 알림 카드 2개, 그 아래 둥지를 놓았다.
- 바탕은 흰색과 하늘색, 누르는 곳은 파란색 하나. 깔끔한 서비스 화면에 나뭇가지 갈색 둥지로 개성을 더했다.
- Problem은 흰 카드 3장이다. 카드마다 글자 없는 그림(놓친 날짜 달력, 답 없는 문의, 흩어진 정보처)을 넣었다.
- 모서리는 둥글게(카드 24px, 안쪽 16px, 버튼 12px). 움직임은 첫 화면 글이 한 번 올라오는 것과 버튼 반응뿐이다. 목업은 정적이다.

## 색과 글꼴

색은 Taste Skill이 배정한 값이다(palette `white-link-blue`, 첫 화면 바탕 `sky`). 토큰 확정 전 시안 전용 값이다.

| 쓰임 | 값 |
| --- | --- |
| 바탕 / Problem 바탕 | `#ffffff` / `#f4f4f4` |
| 글자 / 보조 글자 | `#111111` / `#5f5f5f` |
| 버튼·강조 / 올렸을 때 | `#1a4be0` / `#183fb9` |
| 하늘 / 연한 하늘 / 하늘 위 글자 | `#c6d3df` / `#e4ecf3` / `#25303a`, `#4d5964` |
| 둥지 | `#6f4524`, `#9a6a3c`, `#c79a63` (직접 정함) |

글꼴: **Wanted Sans Variable v1.0.3** 한 가지(제목 500, 본문 400, 버튼 500).

- 출처: https://github.com/wanteddev/wanted-sans (jsDelivr CDN, 글자 조각 나눠 받기)
- 라이선스: SIL Open Font License 1.1 (저장소 `OFL.txt` 확인)

## 스스로 정한 것

- 종류: `software`(알림 서비스). 대상: 향후 주거를 찾는 대학생. 주 행동: 무료 출시 알림 신청하기.
- 아이콘: lucide-react(기존 의존성). `cn`도 재사용했다. 새 의존성 없음.
- 첫 화면 2열은 12칸 격자의 오른쪽 5칸을 목업에 준다. 2열은 윗줄을 맞춘다.
- 스킬 검사가 그림 영역을 알아보도록 스킬이 쓰는 표시(`data-ui`, `data-enter`, `.wrap`, `.hero-text`, `.hero__art`, 페이지 종류 meta)를 붙였다.
- `concepts/b/index.html`의 감싸개를 `<main id="root">`로 바꿨다(스킬의 `main > section` 구조).
- 설명 meta에는 새 문구 대신 기존 첫 줄 카피를 넣었다.

## 불러온 스킬과 도구 결과

스킬: `design-taste-frontend` (Taste Skill v2.5.1, `952435f`). 다른 디자인 스킬은 쓰지 않았다.

| 도구 | 결과 |
| --- | --- |
| `deal.mjs` (첫 화면 배정) | `triptych`. 프로젝트의 정해진 2열 배치와 달라 쓰지 않았다 |
| `start.mjs deal/css` | palette `white-link-blue`, 글꼴 `familjen`(한글이 없어 쓰지 않음) |
| 부품 뽑기 | Problem 바탕 `surface-pairs`, 버튼 `solid`, 첫 화면 바탕 `sky` |
| `copy-lint.mjs` (실제 화면 HTML) | 0 FAIL, 0 WARN |
| `check.mjs` (1440, 1024, 820, 768, 390) | 지적 없음 |
| `consistency.mjs` (5개 폭) | 63 FAIL에서 시작해 16 FAIL, 11 WARN 남음 |
| `shoot.mjs` | 1440은 화면 2장, 390은 Problem이 1.36화면 |
| `perf.mjs` | 2 FAIL, 4 WARN. 글꼴 파일 수 11개(기준 4개 이하), 약 241KB. 레이아웃 흔들림 0 |
| `gate.mjs` (마감 검사) | **GATE: FAIL 6 (round 1 of 3)**. 통과하지 못했다 |

gate에 남은 6개. 면제(waiver)는 쓰지 않았다.

| 검사 | 내용 | 고치지 않은 이유 |
| --- | --- | --- |
| `cta` | 마지막 섹션(Problem)에 버튼이 없음 | CTA 위치는 Hero·Sticky·하단만. 섹션·문구 추가 금지 |
| `copy-fact` | 첫 화면에 숫자·날짜 같은 사실이 없음 | 카피 추가·변경 금지 |
| `moment-none` | 스크롤 연출(moment)이 없음 | 스킬 부품을 `public/`에 넣어야 하는데 바꿀 수 있는 파일이 아님. 목업은 정적 |
| `container-edges` 2건 | 1440에서 좌우 여백 160px(스킬 기준 64~120px) | 내용 최대 1120px 조건 |
| `split-pair` | 2열 간격이 24px이 아님 | 2열 간격 32/48px 조건 |

`consistency.mjs`의 나머지 FAIL은 위 항목이 폭마다 반복된 것과, 390에서 Problem이 정확히 1화면·2화면이 아닌 것(`section-height`, 약 1.4화면)이다. 카드 3장에 그림을 모두 보이게 두면서 빈 화면을 만들지 않으려고 내용 높이대로 두었다.

WARN: `copy-headline`·`copy-actions`·`orphan`(카피 고정), `empty-area`(세로로 긴 태블릿의 첫 화면), `moment-none`, `skip-link`·`share-meta`(새 문구·이미지 필요).

## 지키지 않은 스킬 규칙과 이유

| 스킬 규칙 | 이유 |
| --- | --- |
| 카피를 먼저 새로 쓴다, h1에 서비스 종류를 넣는다 | 카피 고정 |
| 사진·실제 제품 화면을 늘린다 | 사진·외부 이미지 금지, 목업은 알림 카드 2개 |
| nav, footer, 로고, 마무리 섹션, 본문 바로가기, 공유 이미지·아이콘 | 범위 밖(Hero·Problem만), 로고·새 문구 금지 |
| 스킬의 `system.css`·`system.js`·layout·motion 부품을 `public/`에 복사해 쓴다 | `public/`은 바꿀 수 없음. 규칙 값만 Tailwind로 옮겼다 |
| 효과(shader) 1개, moment 1~2개, 카드 반복 움직임 | 위와 같은 이유, 목업은 정적 |
| 여백 120/72px, 폭 1280px, 간격 24px, 모바일도 왼쪽 정렬 | 프로젝트의 64/80/96, 1120px, 32/48px, 모바일 Hero 가운데 정렬 우선 |
| 첫 화면은 배정된 형태를 쓴다 | 프로젝트의 정해진 배치 우선 |
| 배정된 첫 번째 글꼴 조합, 글꼴 파일 4개 이하 | 한글이 필요함. 조각 나눠 받기가 전송량이 더 적음 |
| 세로 가운데 맞춤 금지 | 상단 바가 없어, 큰 화면에서 첫 화면 덩어리를 세로 가운데에 두었다 |
| 제품 자리에 그림을 그려 넣지 않는다 | 제품(알림 카드)은 실제 HTML이고, 둥지는 브랜드 꾸밈으로만 그렸다 |
| 모바일 CTA 외 버튼 높이 44px | 모든 폭에서 48px |
| `cards.md`, `sections-library.md` 정독 | 스킬 부품을 쓰지 않아 읽지 않았다 |
| 등장 모션은 `motion.js`가 맡는다 | 부품 없이 CSS로 같은 약속(`m-enter`, `data-enter`)을 구현. 그림은 움직이지 않음 |

## 확인 결과

- 320, 390, 768, 1024, 1440px: 가로 넘침 0, 화면 밖으로 나간 요소 0, 콘솔 오류 0 (headless Playwright Chromium).
- 위 5개 폭: 화면 글자가 `landingCopy.ts`의 Hero·Problem과 같고, 빠지거나 더해진 글자 없음.
- 버튼 높이 48px. 키보드 Tab에 2px 파란 테두리. 마우스를 올리면 1px 올라가고 색이 진해짐.
- reduced motion에서 등장·버튼 움직임이 꺼짐.
- 글자 대비 최저 6.39:1.
- `pnpm typecheck`, `pnpm exec eslint src/concepts/b`, `pnpm exec prettier --check src/concepts/b concepts/b`, `pnpm build` 통과.

## 미확인

- 실제 휴대폰, iOS Safari·Firefox, 화면 읽기 프로그램.
- 등장 모션을 눈으로 본 확인(계산된 스타일만 확인).
- CDN 글꼴을 못 받을 때의 모습.
- 신청 버튼 동작(연결하지 않음).
- 단위·E2E 테스트(`pnpm test`)는 실행하지 않았다. 시안 폴더만 바꿨고 테스트 파일을 만들지 않았다.
- Problem의 꾸밈 그림이 "목업은 알림 카드 2개" 조건에 어긋나지 않는지는 D09에서 사용자가 판단해야 한다.
