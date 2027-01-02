import { ActivityIndicator, StyleSheet } from 'react-native'

import { colors } from '@/shared/theme/colors'
import { layout } from '@/shared/theme/layout'

/** 불러오는 중 표시. */
export function LoadingView() {
  return (
    <ActivityIndicator
      accessibilityLabel="불러오는 중"
      color={colors.action}
      size="large"
      style={styles.indicator}
    />
  )
}

const styles = StyleSheet.create({
  indicator: {
    flexGrow: 1,
    padding: layout.screenPadding,
  },
})
