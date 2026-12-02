# D08 시안 버전2 노트

## 방향
병아리가 모집 소식을 알려 주는 화면. 선명한 평평한 색, 둥근 모서리와 굵은 갈색 외곽선(로고와 같은 선), 아래 두께가 있어 눌리는 버튼, 알림 카드 2개는 병아리의 말풍선.

## 글꼴
| 쓰임 | 이름 | 출처 | 라이선스 |
| --- | --- | --- | --- |
| 제목·버튼 | Jua | Google Fonts | SIL OFL 1.1 (google/fonts의 OFL.txt 확인) |
| 본문 | 나눔스퀘어라운드 400/700/800 (CSS 이름 `Dungji Round`) | 네이버 `hangeul.pstatic.net` | SIL OFL 1.1 (2차 자료로 확인, 네이버 공식 안내 본문은 미확인) |

## 쓴 자산
`src/concepts/shared/logo.png`, lucide-react(`Bell`, `House`, `GraduationCap`), 직접 만든 SVG(달력·문·지도)와 CSS. Fluent 3D 그림은 쓰지 않음.

## 스스로 정한 것
- 외곽선·그림자용 파생색: 선 `#EBE6E1`, 버튼 아래 `#D56A22`, 병아리 바닥 `#F4BF3C`.
- 본문 최대 폭 1120px은 좌우 padding을 뺀 폭.
- Problem 카드는 주황·노랑·갈색(로고 색). 그림은 모바일에서 오른쪽 아래, 768px부터 위.
- 움직임은 버튼 눌림만. reduced motion이면 전환 없음.
- 로고와 그림은 장식으로 처리(`alt=""`, `aria-hidden`).
- 재사용할 기존 컴포넌트가 없어(`src/components`는 비어 있음) 시안 폴더에 새로 만들고 `cn`, `landingCopy`는 재사용.

## 지키지 않은 스킬 규칙
- 제목 위 작은 라벨을 피하라는 규칙: 승인 카피의 `eyebrow`는 뺄 수 없음.
- 설계를 사용자에게 확인하는 절차: 제작 계획이 이미 승인되어 생략.

## 확인 결과
- 320/390/768/1024/1440: 가로 넘침 없음, 단어 중간 줄바꿈 없음, 콘솔 오류 없음.
- 문구가 `landingCopy.ts`의 Hero·Problem과 일치(공백 제외 비교).
- 키보드 focus 표시, 버튼 눌림, reduced motion에서 전환 0초.
- WebKit 390px 가로 넘침 없음.
- `pnpm typecheck`, eslint, prettier check, `pnpm build` 통과.
- 320px에서는 일부 문장이 단어 단위로 두 줄이 됨.

## 미확인
- 실제 휴대폰, 스크린 리더, Firefox.
- 빌드 결과물을 띄워 본 화면(캡처는 개발 서버 기준).
- 대비는 도구로 측정하지 않음(색 값은 탐색 기록 2 기준).
- 외부 글꼴 요청의 개인정보 검토, 글꼴을 못 불러올 때의 화면.
