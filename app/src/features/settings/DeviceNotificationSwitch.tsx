import { Linking, Pressable, StyleSheet, View } from 'react-native'

import { useNotificationPermission } from '@/shared/notifications/useNotificationPermission'
import { colors } from '@/shared/theme/colors'
import { borderWidth, layout, radius } from '@/shared/theme/layout'
import { AppText } from '@/shared/ui/AppText'

/** 이 기기의 알림 상태. 앱이 직접 켜고 끌 수 없어 누르면 기기 설정을 연다. */
export function DeviceNotificationSwitch() {
  const { permission } = useNotificationPermission()
  const isOn = permission === 'granted'

  return (
    <View>
      <View style={styles.row}>
        {/* 권한을 확인하기 전에는 꺼짐으로 잘못 보이지 않게 비워 둔다. */}
        {permission && (
          <>
            <AppText variant="switchState" color={isOn ? 'successInk' : 'offInk'}>
              {isOn ? 'ON' : 'OFF'}
            </AppText>
            <Pressable
              accessibilityRole="switch"
              accessibilityLabel="이 기기 알림"
              accessibilityHint="누르면 기기 설정이 열려요."
              accessibilityState={{ checked: isOn }}
              onPress={() => void Linking.openSettings()}
              style={styles.switch}
            >
              <View style={[styles.track, isOn && styles.trackOn]}>
                <View style={[styles.thumb, isOn && styles.thumbOn]} />
              </View>
            </Pressable>
          </>
        )}
      </View>
      <AppText variant="caption" color="sub" style={styles.hint}>
        스위치를 누르면 기기 설정이 열려요.
      </AppText>
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    height: layout.controlHeight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: 16,
    paddingRight: 12,
    borderWidth: borderWidth.thin,
    borderColor: colors.line,
    borderRadius: radius.control,
  },
  switch: {
    height: layout.touchSize,
    justifyContent: 'center',
  },
  track: {
    width: 56,
    height: 32,
    justifyContent: 'center',
    // 테두리를 포함해 손잡이 둘레가 4가 되게 한다.
    paddingHorizontal: 4 - borderWidth.strong,
    borderWidth: borderWidth.strong,
    borderColor: colors.off,
    borderRadius: radius.full,
    backgroundColor: colors.offBand,
  },
  trackOn: {
    alignItems: 'flex-end',
    borderColor: colors.success,
    backgroundColor: colors.successBand,
  },
  thumb: {
    width: 24,
    height: 24,
    borderRadius: radius.full,
    backgroundColor: colors.off,
  },
  thumbOn: {
    backgroundColor: colors.success,
  },
  hint: {
    marginTop: 8,
  },
})
