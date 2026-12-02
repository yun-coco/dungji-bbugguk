# 디자인 탐색 기록 2 (D08 다시 만들기)

[첫 번째 탐색](DESIGN_EXPLORATION.md)의 시안 3개를 보고 사용자가 처음부터 다시 만들기로 했다. 이 문서는 그 이후의 과정과 결정을 기록한다. 아래 색과 글꼴은 시안용 방향이며 확정 토큰이 아니다.

2026-12-02 사용자가 새 제작 계획을 승인해 [디자인 브리프](../design/DESIGN_BRIEF.md), [디자인 명세](DESIGN_SPEC.md), [개발 태스크](TASKS.md), [테스트 계획](TEST_PLAN.md)을 새 방식에 맞게 고쳤다.

## 진행 순서 (2026-12-02)

1. UI/UX Pro Max로 스타일 후보를 살펴봤다.
2. 주황 조합을 비교해 색 방향을 골랐다.
3. 사용자가 로고와 참고 화면 두 벌을 제공했다.
4. 로고와 참고 화면에 맞춰 색을 다시 정했다.
5. 3D 그림 자산을 골랐다.
6. 다음은 Frontend Design으로 시안을 만들어 먼저 본다. 검토 스킬(Taste, Hallmark) 적용 여부는 결과를 본 뒤 정한다.

## 1. UI/UX Pro Max

- 버전 v2.15.0, 커밋 `a242a3e`. user scope(`~/.agents/skills/ui-ux-pro-max`)에 설치했다.
- 처음에는 에이전트가 사용자에게 묻지 않고 검색어를 정해 실행했다. 설명서의 검색 규칙도 지키지 않아 그 결과는 판단 근거에서 뺐다.
- 이후 사용자가 고른 분위기 4가지로 `--design-system` 검색을 했다.

| 분위기 | 검색어 | 대표 색 | 버튼 색 | 바탕 | 추천 글꼴 |
| --- | --- | --- | --- | --- | --- |
| 친근·발랄 | `student housing friendly playful` | `#F97316` | `#2563EB` | `#FFF7ED` | Fredoka, Nunito |
| 믿음직·차분 | `student housing trustworthy calm` | `#2563EB` | `#EA580C` | `#F8FAFC` | Lora, Raleway |
| 깔끔·미니멀 | `student housing clean minimal` | `#1E3A8A` | `#7C3AED` | `#F8FAFC` | Outfit, Work Sans |
| 선명·활기 | `student housing vibrant energetic` | `#E11D48` | `#2563EB` | `#FFF1F2` | Outfit, Work Sans |

- 네 결과 모두 구성과 스타일(Minimalism & Swiss Style)이 같고 색과 글꼴만 달랐다.
- 추천 글꼴은 영문용이라 한국어 글꼴은 따로 정해야 한다.

## 2. 주황 조합 비교

사용자가 "친근·발랄" 결과의 주황 테마를 마음에 들어 해 주황 조합 3개를 더 만들었다. 3개는 검색 결과가 아니라 스킬의 색 데이터에 있는 조합을 같은 미리보기 틀에 넣은 것이다. 사용자는 orange 3을 골랐고, 4번 단계에서 값을 다시 바꿨다.

| 안 | 원래 용도 | 테마 | 버튼 | 바탕 | 글자 |
| --- | --- | --- | --- | --- | --- |
| friendly | 검색 결과 | `#F97316` | `#2563EB` | `#FFF7ED` | `#9A3412` |
| orange 1 | Local Events & Discovery | `#EA580C` | `#2563EB` | `#FFF7ED` | `#0F172A` |
| orange 2 | Road Trip Planner | `#EA580C` | `#D97706` | `#FFF7ED` | `#0F172A` |
| orange 3 | Crowdfunding Platform | `#D97706` | `#16A34A` | `#FFFBEB` | `#0F172A` |

![friendly와 주황 조합 3개의 색 미리보기](images/d08-2-orange.png)

## 3. 로고와 참고 화면

로고

- 둥지에 앉은 주황 병아리, 굵은 갈색 외곽선의 평면 그림.
- 1254×1254 PNG, 약 950KB, 배경 투명. 측정한 주요 색은 주황 `#FC9146`, 갈색 `#462811`, 노랑 `#FDD362`.
- 사용자가 공개 저장소에 커밋하는 것을 허락했다. 시안에는 크기를 줄여 넣는다.

참고 화면은 다른 회사나 작가의 작업물이라 공개 저장소에 올리지 않는다. `images/refs/`에 두고 `.git/info/exclude`로 git에서 제외했으므로, 아래 그림은 사용자의 컴퓨터에서만 보이고 GitHub에서는 깨져 보인다. 워크트리를 삭제하면 이 그림도 함께 사라진다.

사용자는 버전별로 시안을 1개씩 만들기로 했다. 아래 특징은 에이전트가 읽은 것이며 사용자가 이 설명이 보이는 선택지를 골랐다.

| 버전 | 참고 | 가져올 특징 |
| --- | --- | --- |
| 1 | 토스 고객센터, NHN KCP ESG 페이지 | 넓은 여백, 큰 제목, 연한 색 띠로 구역 나누기, 옅은 테두리 카드, 작고 얌전한 버튼, 3D 그림 |
| 2 | 듀오링고 프로필 화면, 듀오링고 글꼴 개선 발표 자료 | 선명한 평면 색, 둥근 두꺼운 테두리, 눌리는 통통한 버튼, 캐릭터 중심, 둥근 글꼴 |

버전1 참고 화면

<img src="images/refs/v1-toss.png" alt="버전1 참고: 토스 고객센터" width="360"> <img src="images/refs/v1-kcp.png" alt="버전1 참고: NHN KCP ESG 페이지" width="360">

버전2 참고 화면

<img src="images/refs/v2-duolingo-profile.png" alt="버전2 참고: 듀오링고 프로필 화면" width="360"> <img src="images/refs/v2-duolingo-fonts.png" alt="버전2 참고: 듀오링고 글꼴 개선 발표 자료" width="360">

## 4. 색 결정

먼저 로고 주황과 orange 3을 비교했다. 사용자는 로고 주황 버튼을 고르고, 글자를 검정에 가까운 갈색으로 진하게, 초록을 로고와 같은 톤으로 바꿔 달라고 했다.

![로고 주황과 초록 버튼, 로고 주황과 주황 버튼, orange 3 비교](images/d08-2-logo-colors.png)

바탕은 두 참고 화면이 모두 흰색이어서 연노랑 대신 흰색으로 바꿨다. 초록은 로고 주황과 밝기·선명함(OKLCH의 L·C)을 맞춘 3개를 비교해 중간 초록을 골랐다. 그림 속 문구는 색을 보기 위한 예시이며 승인 카피가 아니다.

![흰 바탕에 연두, 중간 초록, 민트를 적용한 비교](images/d08-2-greens.png)

| 쓰임 | 값 |
| --- | --- |
| 바탕 | `#FFFFFF` |
| 구역 띠 | `#F7F6F4` |
| 테마·버튼 | `#FC9146` |
| 글자 | `#241408` |
| 보조 글자 | `#6B5C52` |
| 초록 | `#6ACA6F` |

글자 대비(색 값으로 계산)

| 조합 | 대비 |
| --- | --- |
| 글자 / 바탕 | 17.8:1 |
| 글자 / 주황 버튼 | 7.9:1 |
| 글자 / 초록 | 8.7:1 |
| 보조 글자 / 바탕 | 6.4:1 |
| 보조 글자 / 구역 띠 | 5.9:1 |
| 초록 / 바탕 | 2.0:1 |

초록은 흰 바탕의 글자색으로 쓰지 않고 작은 표시와 아이콘 바탕에만 쓴다.

## 5. 3D 그림 자산

버전1의 3D 그림은 코드로 같은 품질을 내기 어려워 상업적으로 쓸 수 있는 자산을 비교했다. 사용자는 **Fluent Emoji 3D**를 골랐다.

![로고와 3dicons 3종, Fluent Emoji 3D 비교](images/d08-2-3d-assets.png)

| 자산 | 라이선스 | 비교하며 본 점 |
| --- | --- | --- |
| [3dicons](https://3dicons.co/about) | CC0 (사이트는 처음 공개판에 적용했다고 적음) | 내려받은 파일에 흰 배경이 있고 400·500px까지 받아짐 |
| [Fluent Emoji 3D](https://github.com/microsoft/fluentui-emoji) (선택) | MIT | 배경 투명, 256px, 그림마다 색이 다름 |

비교 그림에 들어간 Fluent Emoji는 Copyright (c) Microsoft Corporation이며 [라이선스 원문](images/LICENSE-fluentui-emoji.txt)을 따른다.

## 6. 제작 조건

두 시안에 똑같이 적용한다.

- 범위: Hero와 Problem만. TopBar와 다른 섹션은 만들지 않는다.
- 카피: `src/constants/landingCopy.ts`를 그대로 가져다 쓴다. 문구 추가·수정·삭제 금지.
- 폭, 여백, 간격, 열 구성: [디자인 명세의 레이아웃 및 상호작용](DESIGN_SPEC.md#레이아웃-및-상호작용). Hero의 출시 준비 안내는 CTA 바로 아래, 2열에서는 왼쪽에 글과 CTA, 오른쪽에 그림과 목업을 둔다.
- 색: 4번의 값. 글자 대비 4.5:1 이상.
- 목업은 알림 카드 2개이며 정적이다. 로고(`src/concepts/shared/logo.png`)를 Hero에 쓸 수 있다.
- 그림: 로고, lucide-react 아이콘, 직접 만든 CSS·SVG. 버전1은 Problem 카드 3장에 `src/concepts/shared/fluent/`의 그림을 하나씩 쓴다. 그 밖의 사진·외부 이미지는 쓰지 않는다.
- 글꼴: 한글을 지원하는 무료 글꼴만 쓰고 이름·출처·라이선스를 남긴다.
- 신청 버튼은 모양만 만들고 동작을 연결하지 않는다.
- 단어 중간 줄바꿈을 피하고, 키보드 focus가 보이며, 움직임이 있으면 reduced motion을 존중한다.
- 스킬은 Frontend Design만 쓴다. 각 시안 세션은 자기 버전의 참고 화면만 본다.

## 7. 제작 결과

2026-12-02에 제작하고 2026-12-03에 합친 상태를 확인했다. 두 시안 모두 Claude Code(`claude-sonnet-5-5`)와 Frontend Design만 사용했고, 시안별 워크트리·세션에서 각자 자기 버전의 참고 화면을 받아 만들었다. 검토 스킬은 적용하지 않았다. 제작 시간은 각각 약 5분이다.

| 시안 | 주소 | 특징 | 글꼴 | 상세 기록 |
| --- | --- | --- | --- | --- |
| 버전1 | `/concepts/v1/` | 연한 회색 Hero, 둥근 받침 위 병아리, 작은 버튼, 옅은 테두리 카드와 Fluent 3D 그림(`calendar`, `house`, `world_map`) | Wanted Sans | [NOTES](../../src/concepts/v1/NOTES.md) |
| 버전2 | `/concepts/v2/` | 노란 칸의 병아리와 말풍선 알림, 눌리는 버튼, 주황·노랑·갈색 Problem 카드, 직접 만든 SVG 그림 | Jua, 나눔스퀘어라운드 | [NOTES](../../src/concepts/v2/NOTES.md) |

모바일(390px) 비교. 왼쪽이 버전1, 오른쪽이 버전2.

![D08 버전1·2 시안의 모바일 390px 화면](images/d08-2-compare-mobile.png)

데스크톱(1440px) 비교.

![D08 버전1·2 시안의 데스크톱 1440px 화면](images/d08-2-compare-desktop.png)

합친 상태 확인(Chromium·WebKit, 320/390/767/768/1023/1024/1440px, 두 시안 모두)

- 가로 overflow 없음, 단어 중간 줄바꿈 없음, `landingCopy.ts` 문구의 누락·추가 없음, 깨진 그림 없음, 콘솔 오류 없음.
- CTA 높이는 버전1이 모든 폭 48px, 버전2가 767px 이하 48px·768px 이상 56px.
- typecheck, lint, format:check, unit(1개), E2E(기존 smoke 16개), build 통과. E2E smoke는 시안 페이지를 검사하지 않는다.
- `CF_PAGES_BRANCH=main` build에는 시안 페이지와 시안 그림이 들어가지 않는다.

미확인: 실제 휴대폰·실제 Safari·Firefox, 화면 읽기 프로그램, 200% 확대, 성능 측정.

D09에서 판단할 점

- 버전1은 화면에 "둥지뻐꾹" 글자가 없고 로고를 화면 낭독기에서 숨겼다. 버전2도 로고를 장식으로 처리했다.
- 두 시안 모두 외부 서버에서 글꼴을 불러온다. 개인정보 검토가 필요하다.
- 나눔스퀘어라운드의 OFL 적용은 2차 자료로만 확인했고 네이버 공식 안내 본문은 확인하지 못했다.
- 로고 PNG가 약 310KB다. 선택 후 용량을 줄여야 한다.

## 남은 일

- 사용자의 시안 검토와 선택(D09).
- 검토 스킬 적용 여부 결정.
- 선택한 시안의 글꼴 라이선스 확정과 개인정보 검토.
