import { Pressable, StyleSheet } from 'react-native'

import { colors } from '@/shared/theme/colors'
import { borderWidth, layout, radius } from '@/shared/theme/layout'
import { AppText } from '@/shared/ui/AppText'
import { Icon } from '@/shared/ui/Icon'

type SelectFieldProps = {
  /** 고른 값. 없으면 placeholder를 보여 준다. */
  value?: string
  placeholder: string
  accessibilityLabel: string
  onPress: () => void
}

/** 누르면 고르는 화면을 여는 선택 칸. */
export function SelectField({ value, placeholder, accessibilityLabel, onPress }: SelectFieldProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ text: value ?? placeholder }}
      onPress={onPress}
      style={styles.field}
    >
      <AppText
        variant={value ? 'value' : 'placeholder'}
        color={value ? 'ink' : 'sub'}
        numberOfLines={1}
        style={styles.value}
      >
        {value ?? placeholder}
      </AppText>
      <Icon name="down" size={14} color={value ? 'ink' : 'sub'} />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  field: {
    height: layout.controlHeight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    borderWidth: borderWidth.thin,
    borderColor: colors.line,
    borderRadius: radius.control,
  },
  value: {
    flexShrink: 1,
  },
})
