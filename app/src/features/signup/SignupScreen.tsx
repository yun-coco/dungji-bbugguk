import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'

import { NotificationField } from '@/features/signup/NotificationField'
import type { Region, School } from '@/shared/api/types'
import { ConditionFields } from '@/shared/conditions/ConditionFields'
import { useSession } from '@/shared/session/SessionProvider'
import { colors } from '@/shared/theme/colors'
import { layout } from '@/shared/theme/layout'
import { AppText } from '@/shared/ui/AppText'
import { BottomActionBar } from '@/shared/ui/BottomActionBar'
import { Button } from '@/shared/ui/Button'
import { TopBar } from '@/shared/ui/TopBar'

/** 가입 정보 입력 화면. 입력값은 가입을 마칠 때만 저장한다. */
export function SignupScreen() {
  const { saveMember } = useSession()
  const [school, setSchool] = useState<School | null>(null)
  const [regions, setRegions] = useState<readonly Region[]>([])
  const signup = useMutation({ mutationFn: saveMember })

  return (
    <View style={styles.screen}>
      <TopBar />
      <ScrollView contentContainerStyle={styles.form}>
        <ConditionFields
          hasRequirementTags
          school={school}
          regions={regions}
          onChangeSchool={setSchool}
          onChangeRegions={setRegions}
        />
        <NotificationField />
        {signup.isError && (
          <AppText variant="body" color="error" accessibilityLiveRegion="polite">
            {'가입을 마치지 못했어요.\n인터넷 연결을 확인하고 다시 눌러 주세요.'}
          </AppText>
        )}
      </ScrollView>
      <BottomActionBar>
        <Button
          label="가입 완료"
          disabled={!school || signup.isPending}
          onPress={() => {
            if (school) signup.mutate({ school, regions })
          }}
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
  form: {
    gap: layout.fieldGap,
    paddingTop: 12,
    paddingHorizontal: layout.screenPadding,
    paddingBottom: 56,
  },
})
