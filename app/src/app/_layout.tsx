import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'

/** 모든 화면을 감싸는 최상위 틀. */
export default function RootLayout() {
  return (
    <>
      <Stack screenOptions={{ headerShown: false }} />
      <StatusBar style="dark" />
    </>
  )
}
