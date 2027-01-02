import { Image, Pressable, StyleSheet, Text, View } from 'react-native'

import { layout, radius } from '@/shared/theme/layout'

/** Google 로그인 버튼. 색과 로고는 Google 규정이라 앱 토큰을 쓰지 않는다. */
export function GoogleSignInButton({
  onPress,
  disabled,
}: {
  onPress: () => void
  disabled: boolean
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={styles.button}
    >
      <View style={styles.logo}>
        <Image accessible={false} source={require('./google-g.png')} style={styles.logoFile} />
      </View>
      <Text style={styles.label}>Google로 계속하기</Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  button: {
    height: layout.controlHeight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: '#747775',
    borderRadius: radius.control,
    backgroundColor: '#ffffff',
  },
  logo: {
    width: 20,
    height: 20,
    overflow: 'hidden',
  },
  // 공식 파일(44×44 버튼)에서 가운데 G만 크기 그대로 보여 준다.
  logoFile: {
    position: 'absolute',
    top: -12,
    left: -12,
    width: 44,
    height: 44,
  },
  label: {
    fontSize: 21,
    fontWeight: '500',
    color: '#1f1f1f',
  },
})
