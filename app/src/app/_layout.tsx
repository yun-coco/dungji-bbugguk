import { useFonts } from 'expo-font'
import { Stack } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { StatusBar } from 'expo-status-bar'
import { useEffect } from 'react'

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

  if (!isReady) return null

  return (
    <>
      <Stack screenOptions={{ headerShown: false }} />
      <StatusBar style="dark" />
    </>
  )
}
