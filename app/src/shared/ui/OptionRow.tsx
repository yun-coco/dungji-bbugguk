import { Pressable, StyleSheet } from 'react-native'

import { colors } from '@/shared/theme/colors'
import { borderWidth, layout } from '@/shared/theme/layout'
import { AppText } from '@/shared/ui/AppText'
import { Icon } from '@/shared/ui/Icon'

type OptionRowProps = {
  label: string
  /** 이름 오른쪽의 짧은 안내 */
  hint?: string
  isSelected?: boolean
  /** radio 하나 고르기, checkbox 여러 개 고르기, button 다음 목록 열기 */
  role: 'radio' | 'checkbox' | 'button'
  onPress: () => void
}

/** 고르는 화면의 한 줄. 높이와 선은 사이드 메뉴 항목을 따른다. */
export function OptionRow({ label, hint, isSelected = false, role, onPress }: OptionRowProps) {
  return (
    <Pressable
      accessibilityRole={role}
      accessibilityLabel={hint ? `${label}, ${hint}` : label}
      accessibilityState={role === 'button' ? undefined : { checked: isSelected }}
      onPress={onPress}
      style={styles.row}
    >
      <AppText variant="menuItem" style={styles.label}>
        {label}
      </AppText>
      {hint && (
        <AppText variant="caption" color="sub">
          {hint}
        </AppText>
      )}
      {isSelected && <Icon name="check" size={20} color="action" />}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  row: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginHorizontal: layout.screenPadding,
    borderBottomWidth: borderWidth.thin,
    borderBottomColor: colors.line,
  },
  label: {
    flex: 1,
  },
})
