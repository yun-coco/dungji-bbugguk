import type { TextStyle } from 'react-native'

/**
 * 앱이 켜질 때 불러오는 글꼴 파일. 굵기마다 파일이 다르므로
 * fontWeight 대신 아래 textStyles의 fontFamily로 굵기를 고른다.
 */
export const fontFiles = {
  'WantedSans-Regular': require('wanted-sans/fonts/otf/WantedSans-Regular.otf'),
  'WantedSans-SemiBold': require('wanted-sans/fonts/otf/WantedSans-SemiBold.otf'),
  'WantedSans-Bold': require('wanted-sans/fonts/otf/WantedSans-Bold.otf'),
  'WantedSans-ExtraBold': require('wanted-sans/fonts/otf/WantedSans-ExtraBold.otf'),
}

const families = {
  400: 'WantedSans-Regular',
  600: 'WantedSans-SemiBold',
  700: 'WantedSans-Bold',
  800: 'WantedSans-ExtraBold',
} as const satisfies Record<number, keyof typeof fontFiles>

/** 크기·굵기와 (시안에 있을 때만) 줄 높이·자간으로 글자 모양을 만든다. */
function textStyle(
  fontSize: number,
  weight: keyof typeof families,
  extra: Pick<TextStyle, 'lineHeight' | 'letterSpacing'> = {},
): TextStyle {
  return { fontFamily: families[weight], fontSize, ...extra }
}

/** 쓰임별 글자 모양. */
export const textStyles = {
  loginBrand: textStyle(32, 800, { letterSpacing: -0.64 }),
  detailTitle: textStyle(21, 800, { lineHeight: 28.35, letterSpacing: -0.42 }),
  brand: textStyle(18, 800, { letterSpacing: -0.36 }),
  menuTitle: textStyle(18, 800),
  barTitle: textStyle(18, 700),
  pinDate: textStyle(17, 800, { lineHeight: 20.4 }),
  sectionTitle: textStyle(16, 800),
  itemTitle: textStyle(16, 700, { lineHeight: 24 }),
  button: textStyle(16, 700),
  menuItem: textStyle(16, 700),
  input: textStyle(16, 400, { lineHeight: 25.6 }),
  switchState: textStyle(15, 800),
  period: textStyle(15, 700, { lineHeight: 22.5 }),
  value: textStyle(15, 700),
  placeholder: textStyle(15, 600),
  badgeLarge: textStyle(14, 800),
  label: textStyle(14, 700),
  labelQuiet: textStyle(14, 600),
  body: textStyle(14, 400, { lineHeight: 22.4 }),
  caption: textStyle(13, 400, { lineHeight: 19.5 }),
  captionMedium: textStyle(13, 600),
  captionStrong: textStyle(13, 700),
  badge: textStyle(12, 800),
  mapLabel: textStyle(12, 700),
  posted: textStyle(12, 400),
  tag: textStyle(11, 700, { lineHeight: 14 }),
  tagHint: textStyle(11, 600),
} as const

export type TextVariant = keyof typeof textStyles
