import { StyleSheet, Text } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

/** 앱이 켜지는지 확인하는 임시 첫 화면. 로그인 화면을 만들 때 바꾼다. */
export default function IndexScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <Text accessibilityRole="header">둥지뻐꾹</Text>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
  },
})
