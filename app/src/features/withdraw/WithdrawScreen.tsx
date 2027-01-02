import { useMutation } from '@tanstack/react-query'
import { useRouter } from 'expo-router'
import { ScrollView, StyleSheet, View } from 'react-native'

import { useSession } from '@/shared/session/SessionProvider'
import { colors } from '@/shared/theme/colors'
import { layout } from '@/shared/theme/layout'
import { AppText } from '@/shared/ui/AppText'
import { BottomActionBar } from '@/shared/ui/BottomActionBar'
import { Button } from '@/shared/ui/Button'
import { TopBar } from '@/shared/ui/TopBar'

const consequences = [
  '모든 기기에서 모집 알림이 멈춰요.',
  '저장한 학교와 연고지역, 알림 기록, 보낸 문의 글이 바로 삭제돼요.',
  '다시 가입하면 가입 정보를 처음부터 입력해야 해요.',
]

/** 탈퇴 화면. 지워지는 것을 알리고 한 번 더 확인받는다. */
export function WithdrawScreen() {
  const router = useRouter()
  const { deleteAccount } = useSession()
  const withdrawal = useMutation({ mutationFn: deleteAccount })

  return (
    <View style={styles.screen}>
      <TopBar back={{ title: '탈퇴', onPress: () => router.back() }} />
      <ScrollView contentContainerStyle={styles.content}>
        <AppText variant="sectionTitle" accessibilityRole="header">
          탈퇴하면 되돌릴 수 없어요
        </AppText>
        <View style={styles.list}>
          {consequences.map((text) => (
            <View key={text} style={styles.item}>
              <AppText variant="body" color="sub">
                ·
              </AppText>
              <AppText variant="body" color="sub" style={styles.itemText}>
                {text}
              </AppText>
            </View>
          ))}
        </View>
        {withdrawal.isError && (
          <AppText variant="body" color="error" accessibilityLiveRegion="polite">
            탈퇴하지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.
          </AppText>
        )}
      </ScrollView>
      <BottomActionBar>
        <Button
          label="탈퇴하기"
          disabled={withdrawal.isPending}
          onPress={() => withdrawal.mutate()}
        />
      </BottomActionBar>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.page,
  },
  content: {
    gap: 10,
    paddingTop: 12,
    paddingHorizontal: layout.screenPadding,
    paddingBottom: 56,
  },
  list: {
    gap: 6,
  },
  item: {
    flexDirection: 'row',
    gap: 6,
  },
  itemText: {
    flex: 1,
  },
})
