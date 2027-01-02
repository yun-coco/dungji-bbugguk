import { Pressable, StyleSheet, View } from 'react-native'

import { colors } from '@/shared/theme/colors'
import { borderWidth, layout, radius } from '@/shared/theme/layout'
import { AppText } from '@/shared/ui/AppText'
import { Icon } from '@/shared/ui/Icon'
import { SelectField } from '@/shared/ui/SelectField'

const chipHeight = 32
const innerHeight = layout.controlHeight - borderWidth.thin * 2
// 한 줄이면 선택 칸 높이(48)와 같고, 줄이 늘어도 위아래 여백이 같다.
const rowPadding = (innerHeight - chipHeight) / 2

type MultiSelectFieldProps = {
  items: readonly { id: string; label: string }[]
  placeholder: string
  /** 고르는 화면을 여는 버튼의 화면 읽기용 이름 */
  accessibilityLabel: string
  onOpen: () => void
  onRemove: (id: string) => void
}

/** 고른 값을 칩으로 보여 주는 복수 선택 칸. 많으면 줄을 바꾼다. */
export function MultiSelectField({
  items,
  placeholder,
  accessibilityLabel,
  onOpen,
  onRemove,
}: MultiSelectFieldProps) {
  if (items.length === 0) {
    return (
      <SelectField
        placeholder={placeholder}
        accessibilityLabel={accessibilityLabel}
        onPress={onOpen}
      />
    )
  }

  return (
    <View style={styles.field}>
      {items.map(({ id, label }) => (
        <View key={id} style={styles.chip}>
          <AppText variant="label">{label}</AppText>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${label} 빼기`}
            onPress={() => onRemove(id)}
            style={styles.remove}
          >
            <Icon name="remove" size={14} color="sub" />
          </Pressable>
        </View>
      ))}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        onPress={onOpen}
        style={styles.opener}
      >
        <Icon name="down" size={14} />
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  field: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
    paddingVertical: rowPadding,
    paddingLeft: 8,
    borderWidth: borderWidth.thin,
    borderColor: colors.line,
    borderRadius: radius.control,
  },
  chip: {
    height: chipHeight,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 10,
    borderRadius: radius.chip,
    backgroundColor: colors.band,
  },
  remove: {
    width: 32,
    height: layout.touchSize,
    // 칩보다 큰 누르는 영역을 칩 위아래로 똑같이 넘긴다.
    marginVertical: (chipHeight - layout.touchSize) / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  opener: {
    flex: 1,
    minWidth: layout.touchSize,
    height: innerHeight,
    marginVertical: -rowPadding,
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingRight: 16,
  },
})
