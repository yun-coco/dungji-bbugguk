import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import { colors } from '@/shared/theme/colors'
import { layout } from '@/shared/theme/layout'

/**
 * 화면 아래에 고정하는 버튼 영역. 본문 끝이 흰색으로 흐려지며 가려진다.
 * 바로 위 스크롤 영역에는 아래 여백을 bottomFade보다 크게 둔다.
 */
export function BottomActionBar({ children }: { children: ReactNode }) {
  return <View style={styles.bar}>{children}</View>
}

const styles = StyleSheet.create({
  bar: {
    marginTop: -layout.bottomFade,
    paddingTop: layout.bottomFade,
    paddingHorizontal: layout.screenPadding,
    paddingBottom: 14,
    backgroundImage: `linear-gradient(rgba(255, 255, 255, 0), ${colors.page} ${layout.bottomFade}px)`,
    // 흐린 부분은 눌러도 아래 본문이 눌린다.
    pointerEvents: 'box-none',
  },
})
