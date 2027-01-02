import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import { colors } from '@/shared/theme/colors'
import { borderWidth } from '@/shared/theme/layout'
import { AppText } from '@/shared/ui/AppText'

type InfoTableProps = {
  rows: readonly { title: string; value: ReactNode }[]
}

/** 항목 이름과 값을 나란히 놓은 두 칸 표. 글자 값은 정해진 모양을 입힌다. */
export function InfoTable({ rows }: InfoTableProps) {
  return (
    <View style={styles.table}>
      {rows.map(({ title, value }) => (
        <View key={title} style={styles.row}>
          <View style={styles.title}>
            <AppText variant="captionMedium" color="sub">
              {title}
            </AppText>
          </View>
          <View style={styles.value}>
            {typeof value === 'string' ? <AppText variant="value">{value}</AppText> : value}
          </View>
        </View>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  table: {
    borderTopWidth: borderWidth.strong,
    borderTopColor: colors.ink,
  },
  row: {
    minHeight: 48,
    flexDirection: 'row',
    borderBottomWidth: borderWidth.thin,
    borderBottomColor: colors.line,
  },
  title: {
    width: 108,
    justifyContent: 'center',
    paddingHorizontal: 12,
    backgroundColor: colors.band,
  },
  value: {
    flex: 1,
    justifyContent: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
})
