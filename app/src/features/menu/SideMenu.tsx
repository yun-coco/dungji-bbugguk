import { useEffect, useState } from 'react'
import { Animated, Easing, Modal, Pressable, StyleSheet, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { colors } from '@/shared/theme/colors'
import { borderWidth, layout, shadows } from '@/shared/theme/layout'
import { AppText } from '@/shared/ui/AppText'
import { Icon } from '@/shared/ui/Icon'
import { useReducedMotion } from '@/shared/ui/useReducedMotion'

const menuWidth = 280
const slideDuration = 200

type SideMenuProps = {
  items: readonly { label: string; onPress: () => void }[]
  onClose: () => void
}

/** 오른쪽에서 나오는 메뉴. 어두운 곳이나 닫기를 누르면 닫힌다. */
export function SideMenu({ items, onClose }: SideMenuProps) {
  const { top } = useSafeAreaInsets()
  const isReducedMotion = useReducedMotion()
  const [progress] = useState(() => new Animated.Value(0))

  useEffect(() => {
    Animated.timing(progress, {
      toValue: 1,
      duration: isReducedMotion ? 0 : slideDuration,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start()
  }, [progress, isReducedMotion])

  /** 메뉴를 밀어 넣은 뒤 닫는다. */
  function close() {
    Animated.timing(progress, {
      toValue: 0,
      duration: isReducedMotion ? 0 : slideDuration,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start(onClose)
  }

  const translateX = progress.interpolate({ inputRange: [0, 1], outputRange: [menuWidth, 0] })

  return (
    <Modal
      visible
      transparent
      animationType="none"
      onRequestClose={close}
      statusBarTranslucent
      navigationBarTranslucent
    >
      <Animated.View style={[styles.scrim, { opacity: progress }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="메뉴 닫기"
          onPress={close}
          style={styles.scrimButton}
        />
      </Animated.View>
      <Animated.View style={[styles.menu, { paddingTop: top, transform: [{ translateX }] }]}>
        <View style={styles.head}>
          <AppText variant="menuTitle" accessibilityRole="header">
            메뉴
          </AppText>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="메뉴 닫기"
            onPress={close}
            style={styles.close}
          >
            <Icon name="close" size={24} />
          </Pressable>
        </View>
        {items.map(({ label, onPress }) => (
          <Pressable
            key={label}
            accessibilityRole="button"
            onPress={() => {
              onClose()
              onPress()
            }}
            style={styles.item}
          >
            <AppText variant="menuItem">{label}</AppText>
          </Pressable>
        ))}
      </Animated.View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  scrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.scrim,
  },
  scrimButton: {
    flex: 1,
  },
  menu: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    width: menuWidth,
    backgroundColor: colors.page,
    boxShadow: shadows.menu,
  },
  head: {
    height: layout.topBarHeight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: layout.screenPadding,
    // 44 크기 버튼 안의 24 아이콘이 상단 바 메뉴 버튼과 같은 자리에 오게 한다.
    paddingRight: 7,
  },
  close: {
    width: layout.touchSize,
    height: layout.touchSize,
    alignItems: 'center',
    justifyContent: 'center',
  },
  item: {
    height: 56,
    justifyContent: 'center',
    marginHorizontal: layout.screenPadding,
    borderTopWidth: borderWidth.thin,
    borderTopColor: colors.line,
  },
})
