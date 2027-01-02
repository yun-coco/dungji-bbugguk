import { StyleSheet, View } from 'react-native'

import { useSession } from '@/shared/session/SessionProvider'
import { colors } from '@/shared/theme/colors'
import { LoadingView } from '@/shared/ui/LoadingView'
import { LoadFailedView } from '@/shared/ui/MessageView'

/** 로그인 상태와 가입 여부를 확인하는 동안의 화면. 이전 계정 화면을 가린다. */
export function SessionCheckScreen() {
  const { session, check } = useSession()

  return (
    <View style={styles.screen}>
      {session.status === 'checkFailed' ? (
        <LoadFailedView title="로그인 상태를 확인하지 못했어요" onRetry={() => void check()} />
      ) : (
        <LoadingView />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.page,
  },
})
