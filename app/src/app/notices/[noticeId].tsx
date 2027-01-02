import { useLocalSearchParams } from 'expo-router'

import { NoticeDetailScreen } from '@/features/notice/NoticeDetailScreen'

/** 모집 상세 */
export default function NoticeRoute() {
  const { noticeId } = useLocalSearchParams<{ noticeId: string }>()
  return <NoticeDetailScreen noticeId={noticeId} />
}
