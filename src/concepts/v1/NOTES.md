# D08 시안 버전1 노트

색·글꼴·모양은 시안용이며 확정 토큰이 아니다. 열기: `pnpm dev` → `/concepts/v1/`

## 방향

- 흰 바탕, 연한 띠(Hero), 큰 제목, 옅은 테두리 카드, 작은 버튼, 3D 그림.
- 중심 요소: 둥지 병아리를 두 겹의 둥근 3D 받침(직접 그린 SVG) 위에 올리고, 그 아래에 알림 카드 2개를 엇갈려 놓았다.
- Problem 카드는 3D 그림을 위에 크게 두고 질문·설명을 가운데 정렬했다.

## 글꼴

- Wanted Sans Variable v1.0.3
- 출처: <https://github.com/wanteddev/wanted-sans>, Copyright 2024 The Wanted Sans Project Authors
- 라이선스: SIL Open Font License 1.1 (저장소 `OFL.txt`)
- 불러오는 방식: jsDelivr CDN. 방문자의 브라우저가 외부에 요청하므로 개인정보 검토가 필요하다. 새 의존성은 없다.
- 불러오지 못하면 기기의 한글 글꼴로 보인다.

## 쓴 자산

- `../shared/logo.png`
- `../shared/fluent/`: `calendar`(모집 공고), `house`(빈방), `world_map`(주변 시설). MIT, Copyright (c) Microsoft Corporation
- lucide-react: `Building2`, `House` (알림 카드 아이콘)
- 참고 화면에서는 구성과 모양의 느낌만 가져왔고 그림·문구·색은 쓰지 않았다.

## 스스로 정한 것

- 추가 색: 카드 테두리 `#EBE7E3`, 버튼 hover `#F78635`(글자 대비 약 7.1:1), 받침·그림자의 주황·크림·갈색 음영.
- Problem 제목과 카드는 모든 폭에서 가운데 정렬(명세에 정렬이 없다).
- 768px 이상에서도 알림 카드는 그림 아래에 둔다(병아리를 가리지 않게).
- 모바일 Hero 버튼은 전체 너비가 아니라 내용 너비, 높이 48px(모든 폭).
- 로고와 받침은 장식으로 보고 화면 낭독기에서 숨겼다. 서비스 이름을 알려 줄 방법은 D09에서 정해야 한다.
- 움직임은 버튼 색 전환 하나뿐이며 reduced motion에서는 끈다.
- Tailwind는 이 폴더의 class만 만든다(`source(none)`).

## 지키지 않은 스킬 규칙과 이유

- 제목 위 작은 라벨을 피하라: 승인 카피(eyebrow)라서 그대로 둔다.
- 똑같은 둥근 카드를 늘어놓지 말라: 요청한 "옅은 테두리 카드"이고 Problem 3열이 명세다. 모서리 크기는 카드·알림·버튼을 다르게 했다.
- 색을 4~6개로 잡고 크림 바탕 등을 피하라: 색은 승인값을 그대로 썼다.

## 확인 결과 (2026-12-02, 로컬)

- Chromium·WebKit, 폭 320/390/768/1024/1440: 가로 넘침 없음, 단어 중간 줄바꿈 없음(일부러 자르게 해 검사기가 잡는 것도 확인), 문구가 `landingCopy.ts`와 순서까지 일치, 깨진 그림 없음, 콘솔 오류·경고 없음.
- 글꼴 CDN을 막은 상태: 같은 5개 폭에서 넘침·단어 중간 줄바꿈 없음.
- 키보드: Tab(WebKit은 Option+Tab)으로 버튼에 3px 테두리가 보인다.
- reduced motion: 버튼 전환이 꺼지고 실행 중인 애니메이션이 없다.
- `pnpm typecheck`, `pnpm exec eslint src/concepts/v1`, `pnpm exec prettier --check src/concepts/v1 concepts/v1`, `pnpm build` 통과.
- 390·1440 캡처를 보며 두 번 고쳤고 320·768·1024도 눈으로 봤다.

## 미확인

- 실제 휴대폰, Firefox, 화면 낭독기, 글자 200% 확대.
- 버튼 hover 모습(색 대비는 계산값).
- 외부 글꼴 요청의 개인정보 검토.
- 로고 PNG가 약 300KB다. 선택되면 용량을 줄여야 한다.
- 사용자의 디자인 평가.
