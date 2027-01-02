import { BedDouble, Building2, House } from 'lucide-react'
import type { Notification } from '@/components/ui/notification-list'
import { heroCopy } from '@/constants/landingCopy'

/** 알림 카드 순서(기숙사, 지역학사, 쉐어하우스)와 같은 순서의 아이콘 */
const icons = [Building2, BedDouble, House]

/** Hero와 Solution이 함께 쓰는 모집 알림 예시 3개 */
export const recruitNotifications: readonly Notification[] = heroCopy.mockupCards.map(
  (card, index) => ({ ...card, icon: icons[index] ?? House }),
)
