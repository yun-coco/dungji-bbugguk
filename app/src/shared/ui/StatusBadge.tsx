import { StyleSheet, View } from 'react-native'

import { colors, type ColorName } from '@/shared/theme/colors'
import { borderWidth, radius } from '@/shared/theme/layout'
import { AppText } from '@/shared/ui/AppText'

/** closing 접수 중, soon 접수 예정, unknown 마감 미확인, closed 마감 */
export type StatusKind = 'closing' | 'soon' | 'unknown' | 'closed'

type StatusBadgeProps = {
  kind: StatusKind
  /** "마감 D-3"처럼 뜻을 전하는 글자. 모양은 거들기만 한다. */
  label: string
  /** row는 목록 제목 옆, table은 상세 조건 표 */
  size?: 'row' | 'table'
}

const textColors: Record<StatusKind, ColorName> = {
  closing: 'onAction',
  soon: 'ink',
  unknown: 'sub',
  closed: 'sub',
}

/** 공고의 모집 상태 표시. */
export function StatusBadge({ kind, label, size = 'row' }: StatusBadgeProps) {
  return (
    <View style={[styles.badge, styles[size], styles[kind]]}>
      <AppText variant={size === 'table' ? 'badgeLarge' : 'badge'} color={textColors[kind]}>
        {label}
      </AppText>
    </View>
  )
}

const styles = StyleSheet.create({
  badge: {
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: borderWidth.strong,
    borderRadius: radius.badge,
  },
  row: {
    height: 24,
    paddingHorizontal: 8,
  },
  table: {
    height: 28,
    paddingHorizontal: 10,
  },
  closing: {
    borderColor: colors.action,
    backgroundColor: colors.action,
  },
  soon: {
    borderColor: colors.ink,
  },
  unknown: {
    borderStyle: 'dashed',
    borderColor: colors.sub,
  },
  closed: {
    borderColor: colors.line,
    backgroundColor: colors.line,
  },
})
