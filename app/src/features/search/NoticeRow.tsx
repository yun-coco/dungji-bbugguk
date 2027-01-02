import { Pressable, StyleSheet, View } from 'react-native'

import type { Notice } from '@/shared/api/types'
import { formatMonthDay } from '@/shared/notices/koreanDate'
import { getNoticeStatus } from '@/shared/notices/noticeStatus'
import { formatCost, formatLocation, formatPeriod } from '@/shared/notices/noticeText'
import { colors } from '@/shared/theme/colors'
import { borderWidth, layout } from '@/shared/theme/layout'
import { AppText } from '@/shared/ui/AppText'
import { StatusBadge } from '@/shared/ui/StatusBadge'

type NoticeRowProps = {
  notice: Notice
  isFirst: boolean
  /** 게시판에서만 게시일을 보여 준다. */
  hasPostedDate?: boolean
  onPress: () => void
}

/** 목록의 공고 한 줄. */
export function NoticeRow({ notice, isFirst, hasPostedDate = false, onPress }: NoticeRowProps) {
  const status = getNoticeStatus(notice, new Date())
  const titleColor = status.kind === 'closed' ? 'sub' : 'ink'

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[styles.row, !isFirst && styles.divider]}
    >
      <View style={styles.head}>
        <AppText variant="itemTitle" color={titleColor} style={styles.title}>
          {notice.title}
        </AppText>
        <StatusBadge kind={status.kind} label={status.label} />
      </View>
      <AppText variant="period" color={titleColor} style={styles.period}>
        {formatPeriod(notice)}
      </AppText>
      <View style={styles.meta}>
        <AppText variant="caption" color="sub">
          {formatCost(notice)}
        </AppText>
        <AppText variant="caption" color="sub" style={styles.location}>
          {formatLocation(notice)}
        </AppText>
        {hasPostedDate && (
          <AppText variant="posted" color="sub">
            {`${formatMonthDay(notice.postedDate)} 게시`}
          </AppText>
        )}
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  row: {
    marginHorizontal: layout.screenPadding,
    paddingVertical: 18,
  },
  divider: {
    borderTopWidth: borderWidth.thin,
    borderTopColor: colors.line,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  title: {
    flex: 1,
  },
  period: {
    marginTop: 8,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 4,
  },
  location: {
    flex: 1,
  },
})
