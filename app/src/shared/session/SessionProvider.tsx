import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

import { api } from '@/shared/api/api'
import { queryClient } from '@/shared/api/queryClient'
import type { Member, MemberConditions, SignInProvider } from '@/shared/api/types'

/**
 * 로그인과 가입 여부. 화면은 이 값 하나로 나뉜다.
 * checking 확인 중, checkFailed 연결 실패, signedOut 로그인 필요, needsSignup 가입 필요, member 이용 가능
 */
type SessionState =
  | { status: 'checking' }
  | { status: 'checkFailed' }
  | { status: 'signedOut' }
  | { status: 'needsSignup' }
  | { status: 'member'; member: Member }

type SessionActions = {
  /** 로그인 상태와 가입 여부를 다시 확인한다. */
  check: () => Promise<void>
  signIn: (provider: SignInProvider) => Promise<void>
  signOut: () => Promise<void>
  /** 가입을 마치거나 학교·연고지역을 바꾼다. */
  saveMember: (conditions: MemberConditions) => Promise<void>
  deleteAccount: () => Promise<void>
}

type SessionContextValue = SessionActions & { session: SessionState }

const SessionContext = createContext<SessionContextValue | null>(null)

/** 서버에 로그인 상태와 가입 여부를 차례로 물어 화면 상태를 정한다. */
async function loadSession(): Promise<SessionState> {
  try {
    if (!(await api.hasSession())) return { status: 'signedOut' }
    const member = await api.getMember()
    return member ? { status: 'member', member } : { status: 'needsSignup' }
  } catch {
    return { status: 'checkFailed' }
  }
}

/** 로그인 상태를 앱 전체에 나눠 준다. */
export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<SessionState>({ status: 'checking' })

  useEffect(() => {
    void loadSession().then(setSession)
  }, [])

  const check = useCallback(async () => {
    setSession({ status: 'checking' })
    setSession(await loadSession())
  }, [])

  const signIn = useCallback(
    async (provider: SignInProvider) => {
      if ((await api.signIn(provider)) === 'signedIn') await check()
    },
    [check],
  )

  /** 이전 계정으로 받은 정보를 지우고 로그인 화면으로 보낸다. */
  const leave = useCallback(() => {
    queryClient.clear()
    setSession({ status: 'signedOut' })
  }, [])

  const signOut = useCallback(async () => {
    await api.signOut()
    leave()
  }, [leave])

  const saveMember = useCallback(async (conditions: MemberConditions) => {
    const member = await api.saveMember(conditions)
    setSession({ status: 'member', member })
  }, [])

  const deleteAccount = useCallback(async () => {
    await api.deleteAccount()
    leave()
  }, [leave])

  const value = useMemo(
    () => ({ session, check, signIn, signOut, saveMember, deleteAccount }),
    [session, check, signIn, signOut, saveMember, deleteAccount],
  )

  return <SessionContext value={value}>{children}</SessionContext>
}

/** 로그인 상태와, 그 상태를 바꾸는 함수. */
export function useSession() {
  const value = use(SessionContext)
  if (!value) throw new Error('useSession은 SessionProvider 안에서만 쓸 수 있다.')
  return value
}

/** 가입을 마친 학생. 로그아웃해 화면이 닫히는 동안에는 null이다. */
export function useMember() {
  const { session } = useSession()
  return session.status === 'member' ? session.member : null
}
