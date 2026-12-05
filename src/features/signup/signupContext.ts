import { createContext, useContext } from 'react'
import type { CtaSource } from './tally'

/** 누른 버튼 곁에 보여 줄 안내. inactive는 폼 ID가 없는 때, error는 팝업을 열지 못한 때다. */
export type SignupNoticeState =
  | { ctaSource: CtaSource; kind: 'inactive' }
  | { ctaSource: CtaSource; kind: 'error'; directLink: string }

export interface SignupState {
  isFormOpen: boolean
  notice: SignupNoticeState | null
  openForm: (ctaSource: CtaSource, trigger: HTMLElement) => Promise<void>
}

export const SignupContext = createContext<SignupState | null>(null)

/** 신청 폼 상태를 읽는다. SignupProvider 안에서만 쓴다. */
export function useSignup(): SignupState {
  const state = useContext(SignupContext)
  if (!state) throw new Error('SignupProvider 안에서만 쓸 수 있습니다.')
  return state
}
