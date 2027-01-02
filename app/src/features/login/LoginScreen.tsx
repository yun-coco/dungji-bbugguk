import { useMutation } from '@tanstack/react-query'
import {
  AppleAuthenticationButton,
  AppleAuthenticationButtonStyle,
  AppleAuthenticationButtonType,
} from 'expo-apple-authentication'
import { Image, Platform, StyleSheet, View } from 'react-native'

import { GoogleSignInButton } from '@/features/login/GoogleSignInButton'
import { useSession } from '@/shared/session/SessionProvider'
import { colors } from '@/shared/theme/colors'
import { layout, radius } from '@/shared/theme/layout'
import { AppText } from '@/shared/ui/AppText'

/** 로그인 화면. Apple 버튼은 iPhone에서만 보인다. */
export function LoginScreen() {
  const { signIn } = useSession()
  const login = useMutation({ mutationFn: signIn })

  return (
    <View style={styles.screen}>
      <View style={styles.brand}>
        <Image
          accessible={false}
          source={require('@/shared/assets/logo-3d.webp')}
          style={styles.logo}
        />
        <AppText variant="loginBrand" accessibilityRole="header">
          둥지뻐꾹
        </AppText>
      </View>
      <GoogleSignInButton disabled={login.isPending} onPress={() => login.mutate('google')} />
      {Platform.OS === 'ios' && (
        <AppleAuthenticationButton
          buttonType={AppleAuthenticationButtonType.CONTINUE}
          buttonStyle={AppleAuthenticationButtonStyle.WHITE_OUTLINE}
          cornerRadius={radius.control}
          onPress={() => {
            if (!login.isPending) login.mutate('apple')
          }}
          style={styles.appleButton}
        />
      )}
      {login.isError && (
        <AppText
          variant="body"
          color="error"
          accessibilityLiveRegion="polite"
          style={styles.errorText}
        >
          {'로그인하지 못했어요.\n인터넷 연결을 확인하고 다시 시도해 주세요.'}
        </AppText>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  // 아래를 조금 더 비워 눈에 보이는 가운데에 둔다.
  screen: {
    flex: 1,
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: layout.screenPadding,
    paddingBottom: 48,
    backgroundColor: colors.page,
  },
  brand: {
    alignItems: 'center',
    gap: 12,
    marginBottom: 44,
  },
  logo: {
    width: 144,
    height: 144,
  },
  appleButton: {
    height: layout.controlHeight,
  },
  errorText: {
    textAlign: 'center',
  },
})
