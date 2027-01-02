import { StyleSheet, View } from 'react-native'

import { colors } from '@/shared/theme/colors'
import { borderWidth, radius } from '@/shared/theme/layout'
import { AppText } from '@/shared/ui/AppText'
import { Icon } from '@/shared/ui/Icon'

/** 켜짐·접수 완료를 알리는 초록 상자. */
export function DoneBox({ title, description }: { title: string; description: string }) {
  return (
    <View style={styles.box} accessibilityLiveRegion="polite">
      <View style={styles.icon}>
        <Icon name="check" size={17} color="page" />
      </View>
      <View style={styles.texts}>
        <AppText variant="value" color="successInk">
          {title}
        </AppText>
        <AppText variant="caption">{description}</AppText>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderWidth: borderWidth.strong,
    borderColor: colors.success,
    borderRadius: radius.control,
    backgroundColor: colors.successBand,
  },
  icon: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.success,
  },
  texts: {
    flex: 1,
  },
})
