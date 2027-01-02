# 디자인 시스템 v1.4 --- 버전1 토큰 (D10)과 랜딩 화면 (D12~D15)

확정: 반응형 구조, 정보 계층, 접근성, 일관된 컴포넌트.

2026-12-03에 사용자가 고른 시안 버전1([선택 기록](../landing-page/DESIGN_EXPLORATION_2.md#10-선택-d09-2026-12-03))을 기준으로 색·글자·상태를 확정한다. 값의 근거는 버전1 시안 코드(`src/concepts/v1/`, 2026-12-03 삭제, git 커밋 `e8c39d9`에 있음)다. 버전1에 없던 눌림·비활성·오류·링크는 2026-12-03에 사용자가 예시 화면을 보고 승인했다. 탐색 중에 쓰던 `#FC9146`, `#6ACA6F`, `#A84300`은 쓰지 않는다.

코드의 토큰은 `src/styles/globals.css`의 `@theme`이다(D11). 값의 원본은 이 문서다.

## 방향

- 구역 바탕은 연한 회색(Hero, Solution, Coverage)과 흰색(Problem, Features)을 번갈아 쓰고 마지막 CTA는 `ink`로 마무리한다(2026-12-03 승인). 로고 주황에 맞춘 진한 주황은 행동(신청 버튼, 알림 아이콘 바탕)에만 쓴다.
- 가장 큰 그림은 3D 둥지 병아리다. 아래 구역은 작은 3D 그림(Fluent Emoji 3D)으로 생기를 주고, 카드는 얇은 테두리와 옅은 갈색 그림자로 조용하게 둔다.
- 글꼴은 하나(Wanted Sans)이며 크기와 굵기로 위계를 만든다.
- 큰 글자: 낱말이 칸보다 길 때만 낱말 중간에서 넘긴다. 알림 카드는 글 자리가 10rem보다 좁으면 글이 아이콘 아래로 가고, 지도 목업은 폭이 17rem보다 좁으면 표시를 줄지어 놓는다. 비용 표는 폭이 13rem보다 좁으면 한 곳씩 세로로 쌓고 값 앞에 항목 이름을 붙인다. 고정 버튼의 위아래 여백은 px다.
- 정렬: Hero는 모바일 가운데, 768px부터 왼쪽 글과 오른쪽 그림 2열. 구역 제목은 모든 폭에서 가운데(하단 CTA 제목만 종 옆 왼쪽 정렬). Features 글은 768px부터 옆 목업 쪽으로 정렬한다.
- 라이트 화면만 있다. 다크 모드는 없다.

## 색

| 토큰 | 값 | 쓰임 |
| --- | --- | --- |
| `page` | `#FFFFFF` | 바탕, TopBar, 알림 카드, 이름표, 고정 버튼 바탕, `ink` 위의 글자 |
| `band` | `#F7F6F4` | Hero·Solution·Coverage 바탕, 지도 목업, `ink` 위의 보조 글자 |
| `action` | `#B75E00` | 신청 버튼, 알림 아이콘 바탕 |
| `action-hover` | `#9C5000` | 버튼에 마우스를 올렸을 때, 눌렀을 때 |
| `ink` | `#241408` | 제목·본문 글자, 키보드 focus 테두리, 글자 링크, 하단 CTA 바탕, Before→After 화살표 바탕 |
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
| 3D 장식 그림 바닥(`FloatingArt`) | `radial-gradient(closest-side, rgb(70 40 17 / 0.18), transparent)` 타원 |

하단 고정 버튼 바탕은 `bg-fade-page`(`globals.css`)다. 아래 60px는 `page`이고 그 위 64px에서 완만하게 투명해진다.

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
- 2026-12-03 사용자 결정: 랜딩은 글꼴을 외부 서버에 요청하지 않는다.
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
| Hero 출시 예정 문구 | 12 / 1.33 | | | | 400 | 0 | `sub` 80% |
| 알림 카드 제목 | 16 / 1.375 | | | | 700 | 0 | `ink` |
| 알림 카드 설명 | 14 / 1.5 | | | | 400 | 0 | `sub` |
| 구역 제목 | 28 / 1.34 | 36 | 44 | | 800 | -0.025em | `ink` |
| Problem 질문 | 18 / 1.375 | | 22 | | 700 | -0.01em | `ink` |
| Problem 설명 | 15 / 1.7 | | | | 400 | 0 | `sub` |
| Features 소제목 | 22 / 1.375 | | 28 | | 700 | -0.01em | `ink` |
| Features·CTA·Coverage 설명 | 16 / 1.7 | | 18 | | 400 | 0 | `sub`(CTA는 `band`) |
| 대학 이름표 | 13 / 1.375 | 14 | 16 | | 600(캠퍼스 400) | 0 | `ink`(캠퍼스 `sub`) |
| Footer | 14 / 1.7 | | | | 400 | 0 | `sub`(링크 `ink`) |

767px 이하의 Hero 제목은 `clamp(1.625rem, 8.7vw, 2.375rem)`이다(320px에서 27.8px, 390px에서 33.9px).

## 간격·모서리·크기

폭 구분과 구역 여백의 원본은 [디자인 명세](../landing-page/DESIGN_SPEC.md#레이아웃-및-상호작용)다. 값은 `~767 / 768~ / 1024~` 순서다.

| 항목 | 값 |
| --- | --- |
| 본문 최대 폭 | 1120 (좌우 여백 포함 1200) |
| 좌우 여백 | 20 / 32 / 40 |
| 구역 위아래 여백 | 64 / 80 / 96 |
| Hero 열 간격 | 48(세로) / 32 / 48 |
| Hero 3D 로고 폭 | 칸의 68%와 화면 높이의 30% 중 작은 값 / 칸의 86% / 84% |
| Hero 로고→첫 알림 카드 | 로고 바닥 그림자와 첫 카드 사이 16(둥지 그림 바닥과는 22~31). 2026-12-07 사용자 요청으로 넓힘 |
| TopBar | 높이 56 / 64 / 64, 로고 40, 로고와 이름 사이 8 |
| Hero 글 위아래 간격 | eyebrow→제목 12(1024~ 20), 제목→설명 20(28), 설명→버튼 15(24), 버튼→출시 예정 문구 6(768~ 4.2), 출시 예정 문구 왼쪽 들여쓰기 0(768~ 8) |
| 버튼 | 높이 48, 좌우 24, 모서리 12 |
| 하단 CTA·고정 버튼 폭 | 전체 너비 / 320 / 320 |
| 고정 버튼 여백 | 위 64, 아래 12 |
| 알림 카드 | 모서리 16, 안쪽 16 / 16 / 20, 카드 사이 12, 아이콘과 글 사이 12 / 12 / 16, 좌우 엇갈림 12 / 12 / 40 |
| 알림 아이콘 | 바탕 44(모서리 12), 아이콘 22, 선 2.2 |
| Problem 카드 | 모서리 24, 안쪽 16 / 20 / 24, 카드 사이 12 / 16 / 24, 그림 75 / 64 / 96 |
| After 그림(연필·종) | 28 / 28 / 32 |
| Features 소제목 끝 그림 | 글자 크기의 1.3배 |
| Coverage 학교 그림 | 112 / 144 / 144 |
| 하단 CTA 종 | 40(359 이하) 또는 64 / 96 / 128 |
| 대학 이름표 | 모서리 16, 안쪽 좌우 8 / 12 / 12, 위아래 6, 사이 8 |

## 공통 컴포넌트

| 컴포넌트 | 위치 | 내용 |
| --- | --- | --- |
| `Button` | `src/components/ui/button.tsx` | shadcn/ui Button을 아래 신청 버튼 모양 하나로 맞춤. `asChild`로 링크에도 적용 |
| `Lines` | `src/components/ui/lines.tsx` | 원본 줄바꿈 문구 |
| `Container`, `Section`, `SectionTitle` | `src/components/layout/Section.tsx` | 본문 폭·좌우 여백, 구역 위아래 여백, 구역 제목 |
| `TopBar`, `Footer` | `src/components/layout/` | 상단 이름, 하단 정보와 링크 |
| `StickyCTA` | `src/components/layout/StickyCTA.tsx` | 하단 고정 신청 버튼 |
| `SignupCta` | `src/features/signup/SignupCta.tsx` | 신청 버튼. 누르면 Tally 팝업을 열고, 열지 못하면 곁에 안내를 보여 줌. 신청을 받지 않을 때는 툴팁 안내 |
| `Tooltip` | `src/components/ui/tooltip.tsx` | shadcn/ui Tooltip(radix). 말풍선(`ink` 바탕, `page` 글자, `sub` 테두리 1px, 모서리 12, 좌우 12·위아래 8, 글자 14, 꼬리 14×7, 버튼과 8) |
| `SignupFailedToast` | `src/features/signup/SignupFailedToast.tsx` | 팝업을 열지 못했을 때 화면 위 가운데 토스트(`ink` 바탕, `page` 글자, `sub` 테두리 1px, 모서리 12, 글자 14, 닫기 버튼 36). 저절로 사라지지 않음 |
| `Toaster` | `src/components/ui/sonner.tsx` | shadcn/ui Sonner. 화면 위 가운데, 가장자리에서 16 |
| `SignupProvider` | `src/features/signup/SignupProvider.tsx` | 팝업 열기·닫기 상태, 닫은 뒤 focus 복원 |
| `NotificationList` | `src/components/ui/notification-list.tsx` | 정적 알림 카드 |
| `FloatingArt` | `src/components/ui/floating-art.tsx` | 바닥 그림자가 있는 3D 장식 그림 |
| `TextLink` | `src/components/ui/text-link.tsx` | 글자 링크 |

오류 모양은 D18에서 버튼 곁 상자로 처음 만들었고, 2026-12-07 사용자 요청으로 토스트(`SignupFailedToast`)로 바꿨다.

## 그림 자산

- 3D 로고: `src/assets/logo-3d.webp`.
- Microsoft Fluent Emoji 3D(MIT): `src/assets/fluent/`의 달력, 집, 지도, 연필, 종, 돋보기, 돈주머니, 학교. 2026-12-03 사용자 승인. 라이선스 사본은 `public/licenses/fluentui-emoji-MIT.txt`.
- 사이트에 담아 쓰며 외부 서버에 요청하지 않는다. 장식이므로 대체 글자는 비운다.

## 컴포넌트 상태

### 신청 버튼

| 상태 | 모습 |
| --- | --- |
| 보통 | `action` 바탕, `on-action` 글자, `cursor: pointer` |
| 마우스 올림 | `action-hover` 바탕 |
| 눌림 | `action-hover` 바탕, 크기 0.97. 마우스를 올릴 수 없는 터치 기기에도 `:active`로 적용 |
| 키보드 focus | `ink` 3px 실선, 간격 3px |
| 비활성 | 투명도 50%, `cursor: not-allowed`, `disabled` 속성 |
| 움직임 | 색·크기 전환 150ms `cubic-bezier(0.23, 1, 0.32, 1)`. focus 테두리는 전환하지 않음. reduced motion에서는 전환과 크기 변화 없음 |

### 하단 고정 버튼

| 상태 | 모습 |
| --- | --- |
| 보임 | Hero와 하단 CTA의 신청 버튼이 모두 화면 밖이고 신청 팝업이 닫혀 있을 때 |
| 숨음 | 16px 아래로 내려가며 투명해지고 `invisible`(키보드·화면 읽기에서 제외) |
| 움직임 | 나타날 때 250ms, 사라질 때 200ms, `cubic-bezier(0.23, 1, 0.32, 1)`. reduced motion에서는 전환 없음 |

### Hero 알림 카드 도착

처음 한 번 아래 12px에서 올라오며 나타난다. 600ms, 같은 곡선, 지연 400 / 640 / 880ms. reduced motion에서는 처음부터 보인다. Solution의 알림 카드는 움직이지 않는다.

- 비활성 모습은 신청을 받지 않는 운영 상태에는 쓰지 않는다. 그때는 버튼에 마우스를 올리거나 키보드로 가거나 누르면 [디자인 명세](../landing-page/DESIGN_SPEC.md#운영-상태)의 안내를 툴팁으로 보여 준다.
- 알림 카드와 Problem 카드는 누를 수 없으며 상태가 없다.

### 오류와 링크

| 대상 | 모습 |
| --- | --- |
| 오류 | `error` 색 아이콘과 설명 글을 함께 쓴다. 색만으로 알리지 않는다 |
| 글자 링크 | `ink` 글자, 밑줄(`text-underline-offset: 3px`). 마우스를 올리면 밑줄 2px |
| 링크 키보드 focus | 버튼과 같은 `ink` 3px 실선, 간격 3px |
| 강조 밑줄(링크 아님) | Coverage의 "신청이 많은 지역". 두께 1px, 간격 4px |

## 대비

WCAG 2.x 상대 휘도 공식으로 색 값을 계산했다. 기준은 일반 글자 4.5:1, 큰 글자와 글자가 아닌 요소 3:1이다.

| 앞 / 뒤 | 대비 | 쓰는 곳 | 판정 |
| --- | --- | --- | --- |
| `ink` / `page` | 17.82 | 제목, 카드 제목, 링크 | 통과 |
| `ink` / `band` | 16.50 | Hero 제목, 링크, focus 테두리 | 통과 |
| `sub` / `page` | 6.41 | 카드·Problem 설명 | 통과 |
| `sub` / `band` | 5.93 | Hero eyebrow·설명·안내 | 통과 |
| `sub` 80% / `band` | 3.81 | Hero 출시 예정 문구 | 4.5:1 미달. 2026-12-13 사용자 결정 |
| `on-action` / `action` | 4.55 | 버튼 글자, 알림 아이콘 | 통과 |
| `on-action` / `action-hover` | 5.90 | 버튼 글자(올림·눌림) | 통과 |
| `action` / `band` | 4.21 | 버튼의 모양 경계 | 통과(3:1). 글자색으로는 미달 |
| `error` / `page` | 6.47 | 오류 글자 | 통과 |
| `error` / `band` | 5.99 | 오류 글자 | 통과 |
| `page` / `ink` | 17.82 | 하단 CTA 제목, focus 테두리 | 통과 |
| `band` / `ink` | 16.50 | 하단 CTA 설명 | 통과 |
| `line` / `page` | 1.23 | 장식 테두리 | 장식 전용. 3:1 미달 |
| `band` / `page` | 1.08 | 구역 구분 | 장식 전용. 3:1 미달 |
| 비활성 버튼 글자 / 바탕 | 약 2.0 | 비활성 버튼 | 4.5:1 미달. WCAG 대비 기준의 예외 대상 |

## 둥지뻐꾹 MVP 앱

- 근거: 2026-12-31까지 승인된 [앱 시안](app-mockups/BRIEF.md). 모집 지도·게시판·상세는 `v2/index.html`, 나머지는 `screens/`
- 코드: `app/src/shared/theme/`(값), `app/src/shared/ui/`(공통 컴포넌트)
- 한 화면에만 쓰는 배치는 해당 시안 파일을 따른다.
- 라이트 화면만 있다.

### 앱 색

- 랜딩과 같은 토큰: `page`, `band`, `action`, `action-hover`(눌렀을 때), `on-action`, `ink`, `sub`, `line`, `error`
- 앱에서 더 쓰는 토큰

| 토큰 | 값 | 쓰임 |
| --- | --- | --- |
| `edge` | `#CFC6BE` | 학교·지역 필터 사이 세로선 |
| `success` | `#2E7D4F` | 알림 켜짐의 테두리·아이콘 바탕·스위치 손잡이 |
| `success-ink` | `#1F5E3A` | 알림 켜짐 글자 |
| `success-band` | `#EEF8F1` | 알림 켜짐 바탕 |
| `off` | `#B3261E` | 알림 꺼짐 스위치의 테두리·손잡이 |
| `off-ink` | `#8C1D17` | 알림 꺼짐 글자 |
| `off-band` | `#FDF0EF` | 알림 꺼짐 스위치 바탕 |
| `scrim` | `rgb(36 20 8 / 0.48)` | 사이드 메뉴 뒤 어두운 막 |

- 선택 칸 테두리는 `line`이다. 대비가 3:1보다 낮지만 승인된 시안 값이며, 제목·글자·화살표로도 칸을 알아볼 수 있다.
- Google 로그인 버튼의 `#747775`·`#1F1F1F`는 Google 규정 색이라 토큰으로 두지 않는다.

### 앱 글꼴과 글자 크기

- 글꼴 파일: npm `wanted-sans` 1.0.3의 OTF 4개(400, 600, 700, 800). 앱에 담고 외부 서버에 요청하지 않는다.
- 숫자 폭을 맞춘다(`tabular-nums`).
- 크기는 dp, 줄 높이를 적지 않은 것은 글꼴 기본값이다.

| 이름 | 크기 / 줄 높이 배수 | 굵기 | 자간 | 쓰임 |
| --- | --- | --- | --- | --- |
| `loginBrand` | 32 | 800 | -0.02em | 로그인 화면 서비스 이름 |
| `detailTitle` | 21 / 1.35 | 800 | -0.02em | 모집 상세 제목 |
| `brand` | 18 | 800 | -0.02em | 상단 바 서비스 이름 |
| `menuTitle` | 18 | 800 | 0 | 사이드 메뉴 제목 |
| `barTitle` | 18 | 700 | 0 | 상단 바 뒤로 가기 제목 |
| `pinDate` | 17 / 1.2 | 800 | 0 | 지도 핀 상태 |
| `sectionTitle` | 16 | 800 | 0 | 입력 항목 제목, 게시판 건수 |
| `itemTitle` | 16 / 1.5 | 700 | 0 | 목록의 공고 제목 |
| `button` | 16 | 700 | 0 | 주 버튼 |
| `menuItem` | 16 | 700 | 0 | 사이드 메뉴 항목 |
| `input` | 16 / 1.6 | 400 | 0 | 제안/문의 입력 글 |
| `switchState` | 15 | 800 | 0 | 알림 ON·OFF |
| `period` | 15 / 1.5 | 700 | 0 | 목록의 신청 기간 |
| `value` | 15 | 700 | 0 | 선택한 값, 조건 표의 값, 필터, 보조 버튼, 알림 켜짐 제목 |
| `placeholder` | 15 | 600 | 0 | 빈 선택 칸 |
| `badgeLarge` | 14 | 800 | 0 | 조건 표의 상태 |
| `label` | 14 | 700 | 0 | 칩, 지도·게시판 전환, 켜진 마감 포함 |
| `labelQuiet` | 14 | 600 | 0 | 꺼진 마감 포함, 출처 주소 |
| `body` | 14 / 1.6 | 400 | 0 | 안내 글 |
| `caption` | 13 / 1.5 | 400 | 0 | 비용·위치, 글자 수, 보조 안내 |
| `captionMedium` | 13 | 600 | 0 | 조건 표의 항목 이름 |
| `captionStrong` | 13 | 700 | 0 | 목록 시트 건수, 지도 핀 이름 |
| `badge` | 12 | 800 | 0 | 목록의 상태 |
| `mapLabel` | 12 | 700 | 0 | 지도의 내 학교 |
| `posted` | 12 | 400 | 0 | 게시일, 정렬 안내 |
| `tag` | 11 / 1.27 | 700 | 0 | 필수·선택 태그 |
| `tagHint` | 11 | 600 | 0 | 태그 옆 안내 |

### 앱 간격·모서리·그림자

| 항목 | 값 |
| --- | --- |
| 화면 좌우 여백 | 20 |
| 상단 바 | 높이 67, 로고 40, 로고와 이름 사이 8 |
| 누르는 영역 | 44 이상 |
| 버튼·선택 칸 높이 | 48 |
| 입력 항목 | 항목 사이 32, 제목과 칸 사이 10 |
| 하단 버튼 영역 | 좌우 20, 아래 14, 위 32는 흰색으로 흐려짐 |
| 모서리 | 태그 4, 상태 6, 칩 8, 핀 10, 버튼·칸·사진 12, 목록 시트 20, 필터 26 |
| 테두리 | 기본 1, 강조 1.5 |

| 그림자 | 값 |
| --- | --- |
| 필터 | `0 6px 16px -6px rgb(70 40 17 / 0.3)` |
| 지도 핀 | `0 8px 16px -8px rgb(70 40 17 / 0.5)` |
| 목록 시트 | `0 -10px 28px -14px rgb(70 40 17 / 0.45)` |
| 사이드 메뉴 | `-16px 0 28px -16px rgb(36 20 8 / 0.5)` |

### 앱 공통 컴포넌트

- 두 화면 이상이 쓰는 것만 둔다.

| 컴포넌트 | 내용 |
| --- | --- |
| `AppText` | 위 표의 글자 모양과 색을 입힌 글자. 화면에서 글꼴·크기를 직접 적지 않는다. |
| `Icon` | 시안의 선 아이콘(뒤로, 확인, 닫기, 아래, 메뉴, 빼기, 찾기) |
| `Button` | 주 버튼(`action` 바탕)과 보조 버튼(`action` 테두리 1.5·글자) |
| `TopBar` | 로고·이름 또는 "‹ 제목", 필요한 화면에만 메뉴 버튼 |
| `StatusBadge` | 모집 상태. 목록용(높이 24)과 조건 표용(높이 28) |
| `FormField` | 항목 제목, 필수·선택 태그, 짧은 안내 |
| `SelectField` | 한 개를 고르는 칸 |
| `MultiSelectField` | 여러 개를 고르는 칸. 고른 값은 칸 안 칩이며 넘치면 줄을 바꾼다. |
| `BottomActionBar` | 화면 아래 고정 버튼 영역 |
| `PickerModal`, `OptionRow` | 학교·지역을 고르는 전체 화면과 한 줄. 시안에 없어 사이드 메뉴의 높이 56·선을 따른다. |
| `LoadingView`, `MessageView` | 불러오는 중, 결과 없음·실패·삭제 안내. 시안에 없어 기존 글자와 보조 버튼을 쓴다. |
| `RefreshFailedBar` | 보던 정보를 새로 받지 못했을 때의 안내 줄. 시안에 없어 `band` 바탕을 쓴다. |
| `DoneBox` | 알림 켜짐·문의 접수를 알리는 초록 상자 |

| 상태 | 모습 |
| --- | --- |
| 접수 중(마감 D-n) | `action` 바탕, `on-action` 글자 |
| 접수 예정(시작 D-n) | `ink` 테두리와 글자 |
| 마감 미확인 | `sub` 점선 테두리와 글자 |
| 마감 | `line` 바탕, `sub` 글자 |
| 주 버튼 눌림 | `action-hover` 바탕, 크기 0.97, 150ms `cubic-bezier(0.23, 1, 0.32, 1)`. 움직임 줄이기 설정에서는 크기 변화 없음 |
| 보조 버튼 눌림 | 크기 0.97. 시안에 없어 주 버튼 값을 따른다. |
| 버튼 비활성 | `line` 바탕, `sub` 글자. 랜딩의 투명도 50%와 다르다. |

### 앱 대비

| 앞 / 뒤 | 대비 | 쓰는 곳 | 판정 |
| --- | --- | --- | --- |
| `action` / `page` | 4.55 | 보조 버튼 글자 | 통과 |
| `sub` / `line` | 5.21 | 마감 상태, 비활성 버튼 | 통과 |
| `success-ink` / `success-band` | 7.11 | 알림 켜짐 제목 | 통과 |
| `success-ink` / `page` | 7.72 | 스위치 ON 글자 | 통과 |
| `off-ink` / `page` | 9.12 | 스위치 OFF 글자 | 통과 |
| `success` / `success-band` | 4.64 | 스위치 손잡이 | 통과(3:1) |
| `off` / `off-band` | 5.88 | 스위치 손잡이 | 통과(3:1) |
| `line` / `page` | 1.23 | 선택 칸 테두리 | 3:1 미달. 승인된 시안 값 |

## 디자인 스킬 적용

- Frontend Design plugin 1.1.1(버전1 제작에 쓴 것과 같음)을 D10에서 다시 적용해 색·글꼴·레이아웃·원칙으로 정리하고, 흔한 기본 모양과 비교했다.
- 따뜻한 연회색 띠와 주황 강조, 갈색 계열의 진한 글자색, 제목 위 작은 라벨, 둥근 카드는 스킬이 경계하는 모양과 닮았다. 사용자가 고른 색, 승인 카피, 명세의 구성이므로 바꾸지 않는다.
- 눌림·비활성·오류·링크는 UI/UX Pro Max의 UX 규칙(눌림 반응, 비활성은 흐리게, 색만으로 알리지 않기)을 참고해 제안했고 사용자가 승인했다. Pro Max 색 자료의 `#DC2626`은 `band` 위에서 4.47:1이라 쓰지 않는다.
- 2026-12-04 D15 전체 화면 검토(Frontend Design 1.1.1 원칙): 기억에 남는 요소는 3D 병아리 하나이고 신청 버튼 문구가 일관된다. 사용자가 반영을 고른 것은 휴대폰 첫 화면에서 알림 카드가 잘리던 문제와 띄어쓰기 3곳이다. 사용자 결정과 승인 구성이라 바꾸지 않은 것: Hero와 Solution의 같은 알림 3개, 여러 개의 3D 장식 그림, 비슷한 모양의 둥근 카드, 링크처럼 보일 수 있는 "신청이 많은 지역" 밑줄.
- 2026-12-04 Emil Design(`emil-design-eng`, [emilkowalski/skills](https://github.com/emilkowalski/skills) `f2a50de`, MIT)으로 버튼 눌림, 고정 버튼 전환, 링크, Hero 알림 도착을 다듬었고 사용자가 반영을 골랐다. 값 비교: 버튼 눌림 없음→0.97, 고정 버튼 300ms→250/200ms, 곡선 Tailwind 기본→`cubic-bezier(0.23, 1, 0.32, 1)`.

## 확인과 미확인

2026-12-03 로컬 확인

- 버전1 시안의 계산된 스타일: Chromium 320/390/768/1024/1280/1440px, WebKit 390/1440px.
- 신청 버튼의 보통·올림·키보드 focus·reduced motion 모습과 Wanted Sans 불러오기: Chromium·WebKit 1440px.
- 눌림·비활성·오류·링크는 저장소 밖의 임시 예시 화면으로 모양을 승인받았다.
- D11 공통 컴포넌트(임시 확인 화면, Chromium·WebKit 320/390/767/768/1023/1024/1440px): 가로 넘침 없음, 버튼 높이 48, 여백이 위 표와 일치, 비활성 버튼은 Tab에서 건너뜀, Enter·Space로 눌림, 외부 요청 없음.
- 눌림·비활성은 `Button`에 있다. 오류는 색 토큰만 있다. 글자 링크는 `TextLink`다. 터치 기기의 눌림은 Chromium에서 `:active`를 강제해 규칙만 확인했다.
- D12~D15 랜딩 화면(2026-12-03, Chromium·WebKit 320/390/767/768/1023/1024/1280/1440px, 임시 점검): 가로 넘침·단어 중간 줄바꿈·깨진 그림·외부 요청·콘솔 오류 없음, 원본 문구 일치, 버튼 높이 48, 고정 버튼 보임/숨김(320/390/768/1440), 키보드 focus, reduced motion, 가로 화면(844x390)의 Footer 링크 눌림.
- 2026-12-04 다듬기 후(Chromium·WebKit·Firefox): 390x844 첫 화면에 첫 알림 카드 전체가 보인다. 375x667에서는 카드 윗부분만 보인다. 2026-12-07 로고와 첫 카드 사이를 넓힌 뒤에도 390x844에서는 첫 카드 전체가 보이지만, 375x667에서는 첫 카드가 첫 화면 바로 아래(8px)로 내려갔다. 버튼 눌림, 전환 시간, 알림 도착 지연, 링크 밑줄, reduced motion에서 움직임 없음.
- 2026-12-04 추가 확인(로컬): Playwright Firefox 159에서 위와 같은 폭·항목 통과. iOS 18.5 시뮬레이터(iPhone 16 Pro) Safari에서 가로 넘침·깨진 그림 없음, 글꼴, 고정 버튼 위치와 보임/숨김 확인. axe(390·1280px) 위반 0, 접근성 트리에서 제목 순서와 버튼·링크 이름 확인. 화면 200% 확대(CSS 폭 640·320, Chromium·WebKit·Firefox) 통과. Lighthouse 13.7.0(운영 빌드, 로컬 preview) mobile 성능 93·접근성 100·권장사항 96·SEO 83, desktop 100·100·96·83.
- 글자만 200%(2026-12-04 수정 후, 320/390/768/1024/1280/1440px, Chromium·WebKit·Firefox와 Chromium 기본 글자 크기 32px): 가로 넘침·글자 넘침 없음. 평소 글자 크기의 화면은 수정 전과 픽셀이 같다. 고정 버튼 영역은 172~252px로 커진다.
- 2026-12-04 PR #5 미리보기(Cloudflare Pages): Chromium·WebKit에서 그림 11/11 표시, 실패한 요청 없음. Lighthouse mobile 성능 99·접근성 100·권장사항 100·SEO 50(LCP 2.0초), desktop 100·100·100·50. SEO 감점은 미리보기의 `x-robots-tag: noindex`와 meta description 없음 때문이다.
- 미해결(D23 대상): favicon 파일이 없어 로컬 preview에서 404 콘솔 오류, meta description과 `robots.txt` 없음.

미확인: 실제 휴대폰(터치 눌림 포함), 맥의 실제 Safari(원격 자동화 설정이 꺼져 있음), 설치형 Firefox 앱, Android Chrome, 화면 읽기 프로그램의 실제 읽기, 강제 색상 모드, production 배포 환경의 Lighthouse.

## 지난 참고값 (쓰지 않음)

시안 선택 전의 참고 기록이며 랜딩 페이지에는 적용하지 않는다.

-   참고 랜딩 팔레트: primary #287C58, deep #1E6346, accent #FFE6A0, background #F2F8F3, surface #DCEEE2, text #203D30, body #52665B, mute #8A8A8A, hairline #EBEBEB, strong #E0E0E0, danger #DC2626, danger-soft #FEF2F2, canvas white, surface-soft #F5F5F5.
-   참고 폰트 Pretendard, 로고 Cafe24 써라운드. Hero 32/36/44px 800, section 26/28/32px 700, card 20px 700, body 16px, caption 12px, button 16px 600. 참고 radius 8px controls/16px cards. 이전 Top Bar는 흰 배경과 그린 로고.
-   기존 OurNest 앱 참고: 흑백, #1A1B1F topbar, #C2410C 강조, 모집중 #C2410C/#FFF1EB, 모집예정 #1D4ED8/#EEF2FF, 상시모집 #15803D/#EBF7EF, 종료 #666666/#F5F5F5. 4px controls, 16px sheet, 44px controls, 34px chips, 88px thumbnails, 3:2 gallery, 월세 우선 bold/tabular, 지도+400px list(태블릿360), 모바일 peek/half/full sheet. 실제 앱 구현 요구사항은 아님.
