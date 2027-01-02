import { useQuery, useQueryClient } from '@tanstack/react-query'

import { api } from '@/shared/api/api'
import type { Notice, NoticeResult } from '@/shared/api/types'

const noticesKey = ['notices'] as const

/** 모든 공고. 학교·지역·마감 여부는 화면에서 거른다. */
export function useNotices() {
  return useQuery({ queryKey: noticesKey, queryFn: api.listNotices })
}

/** 공고 하나. 목록에서 이미 받은 값이 있으면 먼저 보여 준다. */
export function useNotice(noticeId: string) {
  const queryClient = useQueryClient()

  return useQuery({
    queryKey: ['notice', noticeId],
    queryFn: async () => {
      const result = await api.getNotice(noticeId)
      // 삭제된 공고가 목록에 남지 않게 목록도 새로 받는다.
      if (result.status === 'deleted') void queryClient.invalidateQueries({ queryKey: noticesKey })
      return result
    },
    initialData: (): NoticeResult | undefined => {
      const notices = queryClient.getQueryData<readonly Notice[]>(noticesKey)
      const notice = notices?.find(({ id }) => id === noticeId)
      return notice && { status: 'found', notice }
    },
    initialDataUpdatedAt: () => queryClient.getQueryState(noticesKey)?.dataUpdatedAt,
  })
}
