import {
  getPermissionsAsync,
  requestPermissionsAsync,
  type NotificationPermissionsStatus,
} from 'expo-notifications'
import { useCallback, useEffect, useState } from 'react'
import { AppState } from 'react-native'

/** granted 켜짐, askable 아직 물어볼 수 있음, blocked 기기 설정에서만 켤 수 있음 */
export type NotificationPermission = 'granted' | 'askable' | 'blocked'

/** 기기가 알려 준 권한을 화면에 필요한 세 가지로 줄인다. */
function toPermission({ granted, canAskAgain }: NotificationPermissionsStatus) {
  if (granted) return 'granted'
  return canAskAgain ? 'askable' : 'blocked'
}

/** 이 기기의 알림 권한. 기기 설정에 다녀오면 다시 확인한다. 확인 전에는 null이다. */
export function useNotificationPermission() {
  const [permission, setPermission] = useState<NotificationPermission | null>(null)

  useEffect(() => {
    /** 지금 권한을 읽는다. */
    function refresh() {
      void getPermissionsAsync().then((status) => setPermission(toPermission(status)))
    }

    refresh()
    const subscription = AppState.addEventListener('change', (status) => {
      if (status === 'active') refresh()
    })
    return () => subscription.remove()
  }, [])

  /** 기기의 알림 허용 창을 띄우고 고른 결과를 준다. */
  const request = useCallback(async () => {
    const nextPermission = toPermission(await requestPermissionsAsync())
    setPermission(nextPermission)
    return nextPermission
  }, [])

  return { permission, request }
}
