import { createContext, useContext } from 'react'
import type { CtaSource } from './tally'

/** 신청 팝업을 열지 못했을 때 누른 버튼 곁에 보여 줄 안내 */
export interface SignupNoticeState {
  ctaSource: CtaSource
  directLink: string
}

export interface SignupState {
  /** 폼 ID가 있어 신청을 받는 중인지. 아니면 버튼에 툴팁 안내만 보인다. */
  isActive: boolean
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
