import { useMutation } from '@tanstack/react-query'
import { useRouter } from 'expo-router'
import { useState } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'

import { DeviceNotificationSwitch } from '@/features/settings/DeviceNotificationSwitch'
import type { Member, MemberConditions } from '@/shared/api/types'
import { ConditionFields } from '@/shared/conditions/ConditionFields'
import { useMember, useSession } from '@/shared/session/SessionProvider'
import { colors } from '@/shared/theme/colors'
import { layout } from '@/shared/theme/layout'
import { AppText } from '@/shared/ui/AppText'
import { FormField } from '@/shared/ui/FormField'
import { TopBar } from '@/shared/ui/TopBar'

/** 알림 설정 화면. 학교·연고지역은 고르는 즉시 저장한다. */
export function SettingsScreen() {
  const router = useRouter()
  const member = useMember()

  return (
    <View style={styles.screen}>
      <TopBar back={{ title: '알림 설정', onPress: () => router.back() }} />
      <ScrollView contentContainerStyle={styles.form}>
        {member && <SavedConditionFields member={member} />}
        <FormField title="이 기기 알림">
          <DeviceNotificationSwitch />
        </FormField>
      </ScrollView>
    </View>
  )
}

/** 저장한 학교·연고지역. 저장하지 못하면 저장된 값으로 되돌리고 알린다. */
function SavedConditionFields({ member }: { member: Member }) {
  const { saveMember } = useSession()
  // 저장이 끝날 때까지 방금 고른 값을 먼저 보여 준다.
  const [draft, setDraft] = useState<MemberConditions | null>(null)
  const save = useMutation({
    mutationFn: saveMember,
    // 빠르게 여러 번 바꿔도 누른 순서대로 저장한다.
    scope: { id: 'member-conditions' },
  })
  const conditions = draft ?? member

  /** 바꾼 값을 바로 보여 주고 저장한다. */
  function change(changes: Partial<MemberConditions>) {
    const nextConditions = { school: conditions.school, regions: conditions.regions, ...changes }
    setDraft(nextConditions)
    // 여러 번 바꿨다면 마지막 저장이 끝날 때만 불린다.
    save.mutate(nextConditions, { onSettled: () => setDraft(null) })
  }

  return (
    <>
      <ConditionFields
        school={conditions.school}
        regions={conditions.regions}
        onChangeSchool={(school) => change({ school })}
        onChangeRegions={(regions) => change({ regions })}
      />
      {save.isError && (
        <AppText variant="body" color="error" accessibilityLiveRegion="polite">
          저장하지 못했어요. 인터넷 연결을 확인하고 다시 바꿔 주세요.
        </AppText>
      )}
    </>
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
    paddingBottom: 24,
  },
})
