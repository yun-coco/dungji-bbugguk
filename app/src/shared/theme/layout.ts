/** 간격과 크기. 단위는 dp다. */
export const layout = {
  /** 화면 좌우 여백 */
  screenPadding: 20,
  topBarHeight: 67,
  /** 누르는 영역의 최소 크기 */
  touchSize: 44,
  /** 버튼과 선택 칸의 높이 */
  controlHeight: 48,
  /** 입력 항목 사이 간격 */
  fieldGap: 32,
  /** 하단 버튼 위로 본문이 흐려지는 높이 */
  bottomFade: 32,
} as const

/** 모서리 둥글기. */
export const radius = {
  tag: 4,
  badge: 6,
  chip: 8,
  pin: 10,
  control: 12,
  sheet: 20,
  searchPill: 26,
  full: 999,
} as const

/** 테두리 두께. */
export const borderWidth = {
  thin: 1,
  strong: 1.5,
} as const

/** 그림자. boxShadow에 그대로 넣는다. */
export const shadows = {
  searchPill: '0 6px 16px -6px rgba(70, 40, 17, 0.3)',
  pin: '0 8px 16px -8px rgba(70, 40, 17, 0.5)',
  sheet: '0 -10px 28px -14px rgba(70, 40, 17, 0.45)',
  menu: '-16px 0 28px -16px rgba(36, 20, 8, 0.5)',
} as const
