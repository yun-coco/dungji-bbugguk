import { useMutation } from '@tanstack/react-query'
import { useRouter } from 'expo-router'
import { useState } from 'react'
import { KeyboardAvoidingView, StyleSheet, TextInput, View } from 'react-native'

import { api } from '@/shared/api/api'
import { colors } from '@/shared/theme/colors'
import { borderWidth, layout, radius } from '@/shared/theme/layout'
import { textStyles } from '@/shared/theme/typography'
import { AppText } from '@/shared/ui/AppText'
import { BottomActionBar } from '@/shared/ui/BottomActionBar'
import { Button } from '@/shared/ui/Button'
import { DoneBox } from '@/shared/ui/DoneBox'
import { TopBar } from '@/shared/ui/TopBar'

const maxLength = 1000
const placeholder = [
  '이런 것을 적어 주세요.',
  '· 있으면 좋겠는 기능',
  '· 쓰면서 불편했던 점',
  '· 잘못됐거나 빠진 모집 정보',
  '· 그 밖에 궁금한 점',
].join('\n')

/** 제안/문의하기 화면. 보내지 못하면 쓴 글을 그대로 둔다. */
export function InquiryScreen() {
  const router = useRouter()
  const [content, setContent] = useState('')
  const inquiry = useMutation({ mutationFn: api.sendInquiry })
  const goBack = () => router.back()

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.screen}>
      <TopBar back={{ title: '제안/문의하기', onPress: goBack }} />
      {inquiry.isSuccess ? (
        <View style={styles.form}>
          <DoneBox title="잘 받았어요!" description="답변은 가입하신 이메일로 보내드려요!" />
        </View>
      ) : (
        <View style={styles.form}>
          <TextInput
            multiline
            value={content}
            onChangeText={setContent}
            editable={!inquiry.isPending}
            maxLength={maxLength}
            placeholder={placeholder}
            placeholderTextColor={colors.sub}
            accessibilityLabel="제안/문의 내용, 최대 1,000자"
            style={styles.input}
          />
          <View style={styles.below}>
            <AppText variant="caption" color="sub" style={styles.guide}>
              답변은 가입하신 이메일로 보내드려요!
            </AppText>
            <AppText variant="caption" color="sub">
              {`${content.length.toLocaleString('ko-KR')} / 1,000자`}
            </AppText>
          </View>
          {inquiry.isError && (
            <AppText variant="body" color="error" accessibilityLiveRegion="polite">
              보내지 못했어요. 인터넷 연결을 확인하고 다시 보내 주세요.
            </AppText>
          )}
        </View>
      )}
      <BottomActionBar>
        {inquiry.isSuccess ? (
          <Button label="확인" onPress={goBack} />
        ) : (
          <Button
            label="보내기"
            disabled={content.trim() === '' || inquiry.isPending}
            onPress={() => inquiry.mutate(content.trim())}
          />
        )}
      </BottomActionBar>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.page,
  },
  form: {
    flex: 1,
    gap: 8,
    paddingTop: 4,
    paddingHorizontal: layout.screenPadding,
    paddingBottom: 40,
  },
  input: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderWidth: borderWidth.strong,
    borderColor: colors.sub,
    borderRadius: radius.control,
    textAlignVertical: 'top',
    color: colors.ink,
    ...textStyles.input,
  },
  below: {
    flexDirection: 'row',
    gap: 12,
  },
  guide: {
    flex: 1,
  },
})
