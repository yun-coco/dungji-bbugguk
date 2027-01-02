import { QueryClientProvider } from '@tanstack/react-query'
import { useFonts } from 'expo-font'
import { Stack } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { StatusBar } from 'expo-status-bar'
import { useEffect } from 'react'
import { Platform } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { connectAppFocus, queryClient } from '@/shared/api/queryClient'
import { SessionProvider, useSession } from '@/shared/session/SessionProvider'
import { colors } from '@/shared/theme/colors'
import { fontFiles } from '@/shared/theme/typography'

void SplashScreen.preventAutoHideAsync()

/** 모든 화면을 감싸는 최상위 틀. 글꼴을 불러올 때까지 시작 화면을 유지한다. */
export default function RootLayout() {
  const [isLoaded, error] = useFonts(fontFiles)
  // 글꼴을 못 불러와도 기기 기본 글꼴로 앱을 쓸 수 있게 한다.
  const isReady = isLoaded || error !== null

  useEffect(() => {
    if (isReady) SplashScreen.hide()
  }, [isReady])

  useEffect(() => connectAppFocus(), [])

  if (!isReady) return null

  return (
    <QueryClientProvider client={queryClient}>
      <SessionProvider>
        <SessionStack />
      </SessionProvider>
      <StatusBar style="dark" />
    </QueryClientProvider>
  )
}

/** 로그인과 가입 여부에 따라 열 수 있는 화면만 둔다. */
function SessionStack() {
  const { status } = useSession().session
  const { bottom } = useSafeAreaInsets()
  // Android 15부터 화면이 기기 탐색 버튼 뒤까지 그려져 하단 버튼이 가려진다. 그만큼 비운다.
  const contentStyle = {
    paddingBottom: Platform.OS === 'android' ? bottom : 0,
    backgroundColor: colors.page,
  }

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle }}>
      <Stack.Protected guard={status === 'member'}>
        <Stack.Screen name="index" />
        <Stack.Screen name="notices/[noticeId]" />
        <Stack.Screen name="settings" />
        <Stack.Screen name="inquiry" />
        <Stack.Screen name="withdraw" />
      </Stack.Protected>
      <Stack.Protected guard={status === 'signedOut'}>
        <Stack.Screen name="login" />
      </Stack.Protected>
      <Stack.Protected guard={status === 'needsSignup'}>
        <Stack.Screen name="signup" />
      </Stack.Protected>
      <Stack.Protected guard={status === 'checking' || status === 'checkFailed'}>
        <Stack.Screen name="session-check" />
      </Stack.Protected>
    </Stack>
  )
}
