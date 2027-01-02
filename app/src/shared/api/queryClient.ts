import { focusManager, QueryClient } from '@tanstack/react-query'
import { AppState } from 'react-native'

/** 조회는 5분간 최신으로 보고 실패하면 한 번만 다시 시도한다. 저장은 자동으로 다시 보내지 않는다. */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 5 * 60 * 1000, retry: 1, refetchOnWindowFocus: true },
    mutations: { retry: false },
  },
})

/** 앱으로 돌아온 것을 알려 5분이 지난 조회만 다시 하게 한다. */
export function connectAppFocus() {
  const subscription = AppState.addEventListener('change', (status) => {
    focusManager.setFocused(status === 'active')
  })
  return () => subscription.remove()
}
