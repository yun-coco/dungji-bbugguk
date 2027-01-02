import { StyleSheet, Text, type TextProps } from 'react-native'

import { colors, type ColorName } from '@/shared/theme/colors'
import { textStyles, type TextVariant } from '@/shared/theme/typography'

type AppTextProps = TextProps & {
  variant: TextVariant
  color?: ColorName
}

/** 앱 글꼴과 정해진 글자 모양을 입힌 글자. */
export function AppText({ variant, color = 'ink', style, ...props }: AppTextProps) {
  return (
    <Text
      lineBreakStrategyIOS="hangul-word"
      {...props}
      style={[styles.base, textStyles[variant], { color: colors[color] }, style]}
    />
  )
}

const styles = StyleSheet.create({
  base: {
    // 날짜와 금액의 숫자 폭을 맞춘다.
    fontVariant: ['tabular-nums'],
    // Android가 글자 위아래에 더하는 여백을 없애 시안과 높이를 맞춘다.
    includeFontPadding: false,
  },
})
