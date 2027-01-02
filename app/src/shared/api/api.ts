import type {
  Member,
  MemberConditions,
  Notice,
  NoticeResult,
  RegionGroup,
  School,
  SignInProvider,
} from '@/shared/api/types'
import { fakeApi } from '@/shared/api/fake/fakeApi'

/** 앱이 서버에 하는 요청. 실패하면 모두 예외를 던진다. */
export type Api = {
  /** 이 기기에 로그인 상태가 남아 있는지 확인한다. */
  hasSession: () => Promise<boolean>
  /** 학생이 로그인 창을 닫으면 cancelled를 준다. */
  signIn: (provider: SignInProvider) => Promise<'signedIn' | 'cancelled'>
  signOut: () => Promise<void>
  /** 가입을 마치지 않은 계정이면 null을 준다. */
  getMember: () => Promise<Member | null>
  /** 가입을 마치거나 조건을 바꿀 때 쓴다. 저장된 값을 돌려준다. */
  saveMember: (conditions: MemberConditions) => Promise<Member>
  deleteAccount: () => Promise<void>
  listSchools: () => Promise<readonly School[]>
  listRegionGroups: () => Promise<readonly RegionGroup[]>
  listNotices: () => Promise<readonly Notice[]>
  getNotice: (noticeId: string) => Promise<NoticeResult>
  sendInquiry: (content: string) => Promise<void>
}

// 서버를 연결하기 전까지 기기 안의 가짜 서버를 쓴다.
export const api: Api = fakeApi
