import { Image, Pressable, StyleSheet, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { colors } from '@/shared/theme/colors'
import { layout } from '@/shared/theme/layout'
import { AppText } from '@/shared/ui/AppText'
import { Icon } from '@/shared/ui/Icon'

type TopBarProps = {
  /** 있으면 로고 대신 "‹ 제목"을 보여 준다. */
  back?: {
    title: string
    onPress: () => void
    accessibilityLabel?: string
  }
  /** 있으면 오른쪽 끝에 메뉴 버튼을 보여 준다. */
  onOpenMenu?: () => void
}

/** 화면 맨 위 공통 상단 바. */
export function TopBar({ back, onOpenMenu }: TopBarProps) {
  const { top } = useSafeAreaInsets()

  return (
    <View style={{ paddingTop: top, backgroundColor: colors.page }}>
      <View style={[styles.bar, onOpenMenu && styles.barWithMenu]}>
        {back ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={back.accessibilityLabel ?? '뒤로 가기'}
            onPress={back.onPress}
            style={styles.back}
          >
            <Icon name="back" size={16} />
            <AppText variant="barTitle">{back.title}</AppText>
          </Pressable>
        ) : (
          <View style={styles.brand}>
            <Image
              accessible={false}
              source={require('@/shared/assets/logo-3d.webp')}
              style={styles.logo}
            />
            <AppText variant="brand">둥지뻐꾹</AppText>
          </View>
        )}
        {onOpenMenu && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="메뉴 열기"
            onPress={onOpenMenu}
            style={styles.menuButton}
          >
            <Icon name="menu" size={24} />
          </Pressable>
        )}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  bar: {
    height: layout.topBarHeight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: layout.screenPadding,
    paddingBottom: 1,
  },
  barWithMenu: {
    // 44 크기 버튼 안의 24 아이콘이 화면 여백에 맞도록 줄인 값
    paddingRight: 7,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logo: {
    width: 40,
    height: 40,
  },
  back: {
    minWidth: layout.touchSize,
    height: layout.touchSize,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginLeft: -4,
    paddingRight: 12,
  },
  menuButton: {
    width: layout.touchSize,
    height: layout.touchSize,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
