import { useRouter } from 'expo-router'
import { useState, type ComponentProps } from 'react'
import { Alert } from 'react-native'

import { SideMenu } from '@/features/menu/SideMenu'
import { useSession } from '@/shared/session/SessionProvider'
import { TopBar } from '@/shared/ui/TopBar'

/** 햄버거 메뉴가 달린 상단 바. 모집 검색과 모집 상세가 쓴다. */
export function MenuTopBar({ back }: Pick<ComponentProps<typeof TopBar>, 'back'>) {
  const router = useRouter()
  const { signOut } = useSession()
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  /** 이 기기에서 로그아웃한다. 실패하면 로그인 상태를 유지하고 알린다. */
  async function logOut() {
    try {
      await signOut()
    } catch {
      Alert.alert('로그아웃하지 못했어요', '인터넷 연결을 확인하고 다시 시도해 주세요.', [
        { text: '확인' },
      ])
    }
  }

  return (
    <>
      <TopBar back={back} onOpenMenu={() => setIsMenuOpen(true)} />
      {isMenuOpen && (
        <SideMenu
          onClose={() => setIsMenuOpen(false)}
          items={[
            { label: '알림 설정', onPress: () => router.push('/settings') },
            { label: '로그아웃', onPress: () => void logOut() },
            { label: '탈퇴', onPress: () => router.push('/withdraw') },
            { label: '제안/문의하기', onPress: () => router.push('/inquiry') },
          ]}
        />
      )}
    </>
  )
}
