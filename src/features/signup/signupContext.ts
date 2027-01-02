import { createContext, useContext } from 'react'
import type { CtaSource } from './tally'

export interface SignupState {
  /** 폼 ID가 있어 신청을 받는 중인지. 아니면 버튼에 툴팁 안내만 보인다. */
  isActive: boolean
  isFormOpen: boolean
  openForm: (ctaSource: CtaSource, trigger: HTMLElement) => Promise<void>
}

export const SignupContext = createContext<SignupState | null>(null)

/** 신청 폼 상태를 읽는다. SignupProvider 안에서만 쓴다. */
export function useSignup(): SignupState {
  const state = useContext(SignupContext)
  if (!state) throw new Error('SignupProvider 안에서만 쓸 수 있습니다.')
  return state
}
