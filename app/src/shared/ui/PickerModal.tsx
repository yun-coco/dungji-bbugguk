import type { ReactNode } from 'react'
import { Modal, StyleSheet } from 'react-native'
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context'

import { colors } from '@/shared/theme/colors'
import { TopBar } from '@/shared/ui/TopBar'

type PickerModalProps = {
  title: string
  isOpen: boolean
  /** 상단 바와 Android 뒤로 가기가 함께 쓴다. */
  onBack: () => void
  children: ReactNode
}

/** 값을 고르는 전체 화면. */
export function PickerModal({ title, isOpen, onBack, children }: PickerModalProps) {
  return (
    <Modal
      visible={isOpen}
      animationType="slide"
      onRequestClose={onBack}
      statusBarTranslucent
      navigationBarTranslucent
    >
      {/* Modal은 창이 따로라 안전 영역도 따로 잰다. */}
      <SafeAreaProvider>
        <SafeAreaView edges={['bottom']} style={styles.screen}>
          <TopBar back={{ title, onPress: onBack }} />
          {children}
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.page,
  },
})
