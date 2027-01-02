# 둥지뻐꾹 기여 안내

- [저장소 공통 기여 안내](../CONTRIBUTING.md)를 함께 따른다.

## 폴더 구조

- 기능별(검색·가입·알림 등)로 나눈다.
  - 그 기능의 화면과 도구를 함께 둔다.
- 여러 기능이 쓰는 코드만 공용 폴더에 둔다.

| 폴더 | 내용 |
| --- | --- |
| `src/app/` | 화면 주소([Expo Router](https://docs.expo.dev/router/introduction/)). 기능 폴더의 화면을 연결만 한다. |
| `src/features/<기능>/` | 기능별 화면과 도구 |
| `src/shared/` | 여러 기능이 쓰는 코드 |
