import { Pressable, StyleSheet, View } from 'react-native'

import { formatCheckedAt } from '@/shared/notices/noticeText'
import { colors } from '@/shared/theme/colors'
import { layout } from '@/shared/theme/layout'
import { AppText } from '@/shared/ui/AppText'

type RefreshFailedBarProps = {
  /** 지금 보이는 정보를 받은 시각(밀리초) */
  loadedAt: number
  isRetrying: boolean
  onRetry: () => void
}

/** 이미 받은 정보를 보여 주면서 새로 받지 못했음을 알리는 줄. */
export function RefreshFailedBar({ loadedAt, isRetrying, onRetry }: RefreshFailedBarProps) {
  return (
    <View style={styles.bar} accessibilityLiveRegion="polite">
      <AppText variant="caption" style={styles.text}>
        {`새 정보를 불러오지 못했어요. ${formatCheckedAt(new Date(loadedAt))} 정보예요.`}
      </AppText>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: isRetrying }}
        disabled={isRetrying}
        onPress={onRetry}
        style={styles.retry}
      >
        <AppText variant="captionStrong" color={isRetrying ? 'sub' : 'action'}>
          다시 시도
        </AppText>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: layout.screenPadding,
    backgroundColor: colors.band,
  },
  text: {
    flex: 1,
  },
  retry: {
    minWidth: layout.touchSize,
    height: layout.touchSize,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
})
