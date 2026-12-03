# 디자인 시스템 v1.3 --- 버전1 토큰 (D10)

확정: 반응형 구조, 정보 계층, 접근성, 일관된 컴포넌트.

2026-12-03에 사용자가 고른 시안 버전1([선택 기록](../landing-page/DESIGN_EXPLORATION_2.md#10-선택-d09-2026-12-03))을 기준으로 색·글자·상태를 확정한다. 값의 근거는 `src/concepts/v1/` 코드다. 버전1에 없던 눌림·비활성·오류·링크는 2026-12-03에 사용자가 예시 화면을 보고 승인했다. 탐색 중에 쓰던 `#FC9146`, `#6ACA6F`, `#A84300`은 쓰지 않는다.

코드의 토큰은 `src/styles/globals.css`의 `@theme`이다(D11). 값의 원본은 이 문서다.

## 방향

- 흰 바탕에 Hero만 연한 회색 띠를 깔고, 로고 주황에 맞춘 진한 주황은 행동(신청 버튼, 알림 아이콘 바탕)에만 쓴다.
- 눈에 띄는 요소는 3D 둥지 병아리 하나다. 나머지는 얇은 테두리와 옅은 갈색 그림자로 조용하게 둔다.
- 글꼴은 하나(Wanted Sans)이며 크기와 굵기로 위계를 만든다.
- 정렬: Hero는 모바일 가운데, 768px부터 왼쪽 글과 오른쪽 그림 2열. Problem은 모든 폭에서 가운데.
- 라이트 화면만 있다. 다크 모드는 없다.

## 색

| 토큰 | 값 | 쓰임 |
| --- | --- | --- |
| `page` | `#FFFFFF` | 바탕, TopBar, 알림 카드 |
| `band` | `#F7F6F4` | Hero 구역 띠 |
| `action` | `#B75E00` | 신청 버튼, 알림 아이콘 바탕 |
| `action-hover` | `#9C5000` | 버튼에 마우스를 올렸을 때, 눌렀을 때 |
| `ink` | `#241408` | 제목·본문 글자, 키보드 focus 테두리, 글자 링크 |
| `sub` | `#6B5C52` | 보조 글자(eyebrow, 설명, 안내) |
| `line` | `#EBE7E3` | 카드·TopBar의 장식 테두리 1px |
| `on-action` | `#FFFFFF` | `action` 위의 글자와 아이콘 |
| `error` | `#B91C1C` | 오류 글자와 오류 아이콘 |
| `shadow` | `#462811` (`rgb(70 40 17)`) | 모든 그림자의 색. 투명도는 아래 표 |

코드에서는 `--color-<토큰>`이며 `bg-action`, `text-sub`처럼 쓴다. 알림 카드 그림자는 `--shadow-card`(`shadow-card`)다.

- `action`을 `band` 위의 글자색으로 쓰지 않는다(4.21:1).
- `action`을 더 밝게 바꾸지 않는다. 흰 글자 대비가 4.55:1로 기준에 가깝다.
- `line`은 장식에만 쓴다. 입력칸처럼 테두리로 알아봐야 하는 곳에는 대비가 모자란다.

### 그림자

| 쓰임 | 값 |
| --- | --- |
| 알림 카드 | `0 16px 32px -20px rgb(70 40 17 / 0.28)` |
| Hero 로고 바닥 | `radial-gradient(closest-side, rgb(70 40 17 / 0.3), transparent)` 타원 |
| Problem 그림 바닥 | `radial-gradient(closest-side, rgb(70 40 17 / 0.18), transparent)` 타원 |

## 글꼴

| 항목 | 내용 |
| --- | --- |
| 글꼴 | Wanted Sans Variable v1.0.3 |
| 대체 순서 | `'Wanted Sans Variable', 'Apple SD Gothic Neo', 'Malgun Gothic', 'Noto Sans KR', system-ui, sans-serif` |
| 쓰는 굵기 | 400, 600, 700, 800 (파일 범위 400~1000) |
| 저작권 | Copyright 2024 The Wanted Sans Project Authors |
| 라이선스 | SIL Open Font License 1.1. [v1.0.3 원문](https://github.com/wanteddev/wanted-sans/blob/v1.0.3/OFL.txt)을 2026-12-03에 확인 |
| 불러오기 | npm `wanted-sans` 1.0.3을 사이트에 담는다. `src/main.tsx`에서 `variable/split/WantedSansVariable.css`를 가져온다(조각 92개, `font-display: swap`) |
| 라이선스 사본 | `public/licenses/wanted-sans-OFL.txt` |

- OFL 1.1: 무료 사용·웹 삽입·재배포가 가능하다. 글꼴만 따로 팔 수 없다. 배포할 때 저작권 문구와 라이선스 전문을 함께 둔다. 배포 CSS 머리말이 `Wanted Sans Variable`을 Reserved Font Name으로 적었으므로 글꼴을 고쳐 만들면 이 이름을 쓰지 않는다.
- 2026-12-03 사용자 결정: 랜딩은 글꼴을 외부 서버에 요청하지 않는다. 시안 페이지(production 빌드에 없음)는 jsDelivr 그대로다.
- 공통 설정: `word-break: keep-all`, `-webkit-font-smoothing: antialiased`. 여러 줄 문구는 원본 줄바꿈을 지키고 넘치는 줄은 `text-wrap: balance`로 나눈다.

### 글자 크기

크기는 px, 칸 안은 `크기 / 줄 높이 배수`. 빈칸은 왼쪽 값과 같다.

| 쓰임 | ~767 | 768~ | 1024~ | 1280~ | 굵기 | 자간 | 색 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 서비스 이름 | 18 / 1.56 | | | | 800 | -0.02em | `ink` |
| Hero eyebrow | 15 / 1.5 | | 18 / 1.56 | | 600 | 0 | `sub` |
| Hero 제목 | 26~38 / 1.28 | 34 | 42 | 56 | 800 | -0.025em | `ink` |
| Hero 설명 | 16 / 1.7 | | 18 | | 400 | 0 | `sub` |
| 버튼 | 16 / 1.5 | | | | 700 | 0 | `on-action` |
| 버튼 아래 안내 | 14 / 1.43 | | | | 400 | 0 | `sub` |
| 알림 카드 제목 | 16 / 1.375 | | | | 700 | 0 | `ink` |
| 알림 카드 설명 | 14 / 1.5 | | | | 400 | 0 | `sub` |
| 구역 제목 | 28 / 1.34 | 36 | 44 | | 800 | -0.025em | `ink` |
| Problem 질문 | 18 / 1.375 | | 22 | | 700 | -0.01em | `ink` |
| Problem 설명 | 15 / 1.7 | | | | 400 | 0 | `sub` |

767px 이하의 Hero 제목은 `clamp(1.625rem, 8.7vw, 2.375rem)`이다(320px에서 27.8px, 390px에서 33.9px).

## 간격·모서리·크기

폭 구분과 구역 여백의 원본은 [디자인 명세](../landing-page/DESIGN_SPEC.md#레이아웃-및-상호작용)다. 값은 `~767 / 768~ / 1024~` 순서다.

| 항목 | 값 |
| --- | --- |
| 본문 최대 폭 | 1120 (좌우 여백 포함 1200) |
| 좌우 여백 | 20 / 32 / 40 |
| 구역 위아래 여백 | 64 / 80 / 96 |
| Hero 열 간격 | 48(세로) / 32 / 48 |
| TopBar | 높이 56 / 64 / 64, 로고 40, 로고와 이름 사이 8 |
| Hero 글 위아래 간격 | eyebrow→제목 12(1024~ 20), 제목→설명 20(28), 설명→버튼 32(40), 버튼→안내 12 |
| 버튼 | 높이 48, 좌우 24, 모서리 12 |
| 알림 카드 | 모서리 16, 안쪽 16 / 16 / 20, 카드 사이 12, 아이콘과 글 사이 12 / 12 / 16, 좌우 엇갈림 12 / 12 / 40 |
| 알림 아이콘 | 바탕 44(모서리 12), 아이콘 22, 선 2.2 |
| Problem 카드 | 모서리 24, 안쪽 16 / 20 / 24, 카드 사이 12 / 16 / 24, 그림 112 / 96 / 144 |

## 공통 컴포넌트

| 컴포넌트 | 위치 | 내용 |
| --- | --- | --- |
| `Button` | `src/components/ui/button.tsx` | shadcn/ui Button을 아래 신청 버튼 모양 하나로 맞춤. `asChild`로 링크에도 적용 |
| `Lines` | `src/components/ui/lines.tsx` | 원본 줄바꿈 문구 |
| `Container`, `Section` | `src/components/layout/Section.tsx` | 본문 폭·좌우 여백, 구역 위아래 여백 |

TopBar(D12), Footer(D15), 고정 CTA(D16)와 링크·오류·카드 모양은 처음 쓰는 작업에서 만든다.

## 컴포넌트 상태

### 신청 버튼

| 상태 | 모습 |
| --- | --- |
| 보통 | `action` 바탕, `on-action` 글자, `cursor: pointer` |
| 마우스 올림 | `action-hover` 바탕 |
| 눌림 | `action-hover` 바탕. 마우스를 올릴 수 없는 터치 기기에도 `:active`로 적용 |
| 키보드 focus | `ink` 3px 실선, 간격 3px |
| 비활성 | 투명도 50%, `cursor: not-allowed`, `disabled` 속성 |
| 움직임 | 색 전환 150ms `cubic-bezier(0.4, 0, 0.2, 1)`. reduced motion에서는 전환 없음 |

- 비활성 모습은 신청을 받지 않는 운영 상태에는 쓰지 않는다. 그때는 버튼을 누르면 [디자인 명세](../landing-page/DESIGN_SPEC.md#운영-상태)의 안내를 보여 준다.
- 알림 카드와 Problem 카드는 정적이며 상태가 없다.

### 오류와 링크

| 대상 | 모습 |
| --- | --- |
| 오류 | `error` 색 아이콘과 설명 글을 함께 쓴다. 색만으로 알리지 않는다 |
| 글자 링크 | `ink` 글자, 밑줄(`text-underline-offset: 3px`) |
| 링크 키보드 focus | 버튼과 같은 `ink` 3px 실선, 간격 3px |

## 대비

WCAG 2.x 상대 휘도 공식으로 색 값을 계산했다. 기준은 일반 글자 4.5:1, 큰 글자와 글자가 아닌 요소 3:1이다.

| 앞 / 뒤 | 대비 | 쓰는 곳 | 판정 |
| --- | --- | --- | --- |
| `ink` / `page` | 17.82 | 제목, 카드 제목, 링크 | 통과 |
| `ink` / `band` | 16.50 | Hero 제목, 링크, focus 테두리 | 통과 |
| `sub` / `page` | 6.41 | 카드·Problem 설명 | 통과 |
| `sub` / `band` | 5.93 | Hero eyebrow·설명·안내 | 통과 |
| `on-action` / `action` | 4.55 | 버튼 글자, 알림 아이콘 | 통과 |
| `on-action` / `action-hover` | 5.90 | 버튼 글자(올림·눌림) | 통과 |
| `action` / `band` | 4.21 | 버튼의 모양 경계 | 통과(3:1). 글자색으로는 미달 |
| `error` / `page` | 6.47 | 오류 글자 | 통과 |
| `error` / `band` | 5.99 | 오류 글자 | 통과 |
| `line` / `page` | 1.23 | 장식 테두리 | 장식 전용. 3:1 미달 |
| `band` / `page` | 1.08 | 구역 구분 | 장식 전용. 3:1 미달 |
| 비활성 버튼 글자 / 바탕 | 약 2.0 | 비활성 버튼 | 4.5:1 미달. WCAG 대비 기준의 예외 대상 |

## 디자인 스킬 적용

- Frontend Design plugin 1.1.1(버전1 제작에 쓴 것과 같음)을 D10에서 다시 적용해 색·글꼴·레이아웃·원칙으로 정리하고, 흔한 기본 모양과 비교했다.
- 따뜻한 연회색 띠와 주황 강조, 갈색 계열의 진한 글자색, 제목 위 작은 라벨, 둥근 카드는 스킬이 경계하는 모양과 닮았다. 사용자가 고른 색, 승인 카피, 명세의 구성이므로 바꾸지 않는다.
- 눌림·비활성·오류·링크는 UI/UX Pro Max의 UX 규칙(눌림 반응, 비활성은 흐리게, 색만으로 알리지 않기)을 참고해 제안했고 사용자가 승인했다. Pro Max 색 자료의 `#DC2626`은 `band` 위에서 4.47:1이라 쓰지 않는다.

## 확인과 미확인

2026-12-03 로컬 확인

- 버전1 시안의 계산된 스타일: Chromium 320/390/768/1024/1280/1440px, WebKit 390/1440px.
- 신청 버튼의 보통·올림·키보드 focus·reduced motion 모습과 Wanted Sans 불러오기: Chromium·WebKit 1440px.
- 눌림·비활성·오류·링크는 저장소 밖의 임시 예시 화면으로 모양을 승인받았다.
- D11 공통 컴포넌트(임시 확인 화면, Chromium·WebKit 320/390/767/768/1023/1024/1440px): 가로 넘침 없음, 버튼 높이 48, 여백이 위 표와 일치, 비활성 버튼은 Tab에서 건너뜀, Enter·Space로 눌림, 외부 요청 없음.
- 눌림·비활성은 `Button`에 있다. 오류는 색 토큰만 있고, 글자 링크 모양은 아직 제품 코드에 없다. 터치 기기의 눌림은 Chromium에서 `:active`를 강제해 규칙만 확인했다.

미확인: 실제 휴대폰(터치 눌림 포함), 실제 Safari, Firefox, 화면 읽기 프로그램, 글자 200% 확대, 강제 색상 모드, Lighthouse.

## 지난 참고값 (쓰지 않음)

시안 선택 전의 참고 기록이며 랜딩 페이지에는 적용하지 않는다.

-   참고 랜딩 팔레트: primary #287C58, deep #1E6346, accent #FFE6A0, background #F2F8F3, surface #DCEEE2, text #203D30, body #52665B, mute #8A8A8A, hairline #EBEBEB, strong #E0E0E0, danger #DC2626, danger-soft #FEF2F2, canvas white, surface-soft #F5F5F5.
-   참고 폰트 Pretendard, 로고 Cafe24 써라운드. Hero 32/36/44px 800, section 26/28/32px 700, card 20px 700, body 16px, caption 12px, button 16px 600. 참고 radius 8px controls/16px cards. 이전 Top Bar는 흰 배경과 그린 로고.
-   기존 OurNest 앱 참고: 흑백, #1A1B1F topbar, #C2410C 강조, 모집중 #C2410C/#FFF1EB, 모집예정 #1D4ED8/#EEF2FF, 상시모집 #15803D/#EBF7EF, 종료 #666666/#F5F5F5. 4px controls, 16px sheet, 44px controls, 34px chips, 88px thumbnails, 3:2 gallery, 월세 우선 bold/tabular, 지도+400px list(태블릿360), 모바일 peek/half/full sheet. 실제 앱 구현 요구사항은 아님.
