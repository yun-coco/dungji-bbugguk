import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import { colors } from '@/shared/theme/colors'
import { borderWidth, radius } from '@/shared/theme/layout'
import { AppText } from '@/shared/ui/AppText'

type FormFieldProps = {
  title: string
  /** 제목 옆 필수·선택 태그 */
  requirement?: 'required' | 'optional'
  /** 태그 뒤의 짧은 안내 */
  hint?: string
  children: ReactNode
}

/** 제목과 입력 칸을 묶은 입력 항목. */
export function FormField({ title, requirement, hint, children }: FormFieldProps) {
  const isRequired = requirement === 'required'

  return (
    <View>
      <View style={styles.head}>
        <AppText variant="sectionTitle" accessibilityRole="header">
          {title}
        </AppText>
        {requirement && (
          <View style={[styles.tag, isRequired && styles.tagRequired]}>
            <AppText variant="tag" color={isRequired ? 'page' : 'sub'}>
              {isRequired ? '필수' : '선택'}
            </AppText>
          </View>
        )}
        {hint && (
          <AppText variant="tagHint" color="sub">
            {hint}
          </AppText>
        )}
      </View>
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  tag: {
    paddingHorizontal: 4,
    borderWidth: borderWidth.thin,
    borderColor: colors.line,
    borderRadius: radius.tag,
    backgroundColor: colors.page,
  },
  tagRequired: {
    borderColor: colors.ink,
    backgroundColor: colors.ink,
  },
})
