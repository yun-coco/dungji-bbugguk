import { useState } from 'react'
import { Linking, StyleSheet, View } from 'react-native'

import { useNotificationPermission } from '@/shared/notifications/useNotificationPermission'
import { AppText } from '@/shared/ui/AppText'
import { Button } from '@/shared/ui/Button'
import { DoneBox } from '@/shared/ui/DoneBox'
import { FormField } from '@/shared/ui/FormField'

/** 가입할 때 기기 알림을 허용하는 항목. 누르지 않아도 가입할 수 있다. */
export function NotificationField() {
  const { permission, request } = useNotificationPermission()
  const [isDenied, setIsDenied] = useState(false)

  /** 허용 창을 띄우고, 거부하면 기기 설정 안내로 바꾼다. */
  async function allow() {
    setIsDenied((await request()) !== 'granted')
  }

  return (
    <FormField title="모집 알림" requirement="optional">
      {permission === 'granted' ? (
        <DoneBox title="알림이 켜졌어요!" description="새 모집 소식이 오면 알려 드릴게요." />
      ) : isDenied || permission === 'blocked' ? (
        <View style={styles.guide}>
          <AppText variant="body" color="sub">
            알림이 꺼져 있어요. 기기 설정에서 알림을 켜면 모집 알림을 받을 수 있어요.
          </AppText>
          <Button
            variant="outline"
            label="기기 설정 열기"
            onPress={() => void Linking.openSettings()}
          />
        </View>
      ) : (
        <View style={styles.guide}>
          <AppText variant="body" color="sub">
            새 모집 소식을 놓치지 않게 알려 드려요.
          </AppText>
          <Button
            variant="outline"
            label="알림 허용"
            accessibilityLabel="기기 알림 허용하기"
            onPress={() => void allow()}
          />
        </View>
      )}
    </FormField>
  )
}

const styles = StyleSheet.create({
  // 시안: 제목과 안내 사이 6, 안내와 버튼 사이 22
  guide: {
    marginTop: -4,
    gap: 22,
  },
})
