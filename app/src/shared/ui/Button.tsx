import { useState } from 'react'
import { Animated, Easing, Pressable, StyleSheet } from 'react-native'

import { colors } from '@/shared/theme/colors'
import { borderWidth, layout, radius } from '@/shared/theme/layout'
import { AppText } from '@/shared/ui/AppText'
import { useReducedMotion } from '@/shared/ui/useReducedMotion'

const pressedScale = 0.97
const pressDuration = 150
const pressEasing = Easing.bezier(0.23, 1, 0.32, 1)

type ButtonProps = {
  label: string
  onPress: () => void
  /** primary는 화면의 주된 행동, outline은 본문 안의 보조 행동이다. */
  variant?: 'primary' | 'outline'
  disabled?: boolean
  /** 보이는 글자만으로 뜻이 모자랄 때 쓰는 화면 읽기용 이름 */
  accessibilityLabel?: string
  accessibilityRole?: 'button' | 'link'
}

/** 가로를 꽉 채우는 버튼. */
export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  accessibilityLabel = label,
  accessibilityRole = 'button',
}: ButtonProps) {
  const isReducedMotion = useReducedMotion()
  const [scale] = useState(() => new Animated.Value(1))
  const isPrimary = variant === 'primary'

  /** 누를 때 살짝 줄이고 떼면 되돌린다. */
  function animateScale(toValue: number) {
    Animated.timing(scale, {
      toValue: isReducedMotion ? 1 : toValue,
      duration: isReducedMotion ? 0 : pressDuration,
      easing: pressEasing,
      useNativeDriver: true,
    }).start()
  }

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        accessibilityRole={accessibilityRole}
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={onPress}
        onPressIn={() => animateScale(pressedScale)}
        onPressOut={() => animateScale(1)}
        style={({ pressed }) => [
          styles.button,
          isPrimary ? styles.primary : styles.outline,
          isPrimary && pressed && styles.primaryPressed,
          disabled && styles.disabled,
        ]}
      >
        <AppText
          variant={isPrimary ? 'button' : 'value'}
          color={disabled ? 'sub' : isPrimary ? 'onAction' : 'action'}
        >
          {label}
        </AppText>
      </Pressable>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  button: {
    height: layout.controlHeight,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.control,
  },
  primary: {
    backgroundColor: colors.action,
  },
  primaryPressed: {
    backgroundColor: colors.actionHover,
  },
  outline: {
    borderWidth: borderWidth.strong,
    borderColor: colors.action,
    backgroundColor: colors.page,
  },
  disabled: {
    borderColor: colors.line,
    backgroundColor: colors.line,
  },
})
