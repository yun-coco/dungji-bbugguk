import type { Api } from '@/shared/api/api'
import { buildFakeNotices, fakeRegionGroups, fakeSchools } from '@/shared/api/fake/fakeData'
import type { Member } from '@/shared/api/types'

const responseDelay = 400

/** 실제 서버처럼 조금 기다렸다가 답한다. */
async function respond<T>(value: T): Promise<T> {
  await new Promise((resolve) => setTimeout(resolve, responseDelay))
  return value
}

// 앱을 켜 둔 동안만 기억한다. 앱을 다시 켜면 로그아웃 상태로 시작한다.
let isSignedIn = false
let savedMember: Member | null = null

/** 서버를 연결하기 전까지 쓰는 가짜 서버. 학교·공고는 모두 지어낸 값이다. */
export const fakeApi: Api = {
  hasSession: () => respond(isSignedIn),
  signIn: async () => {
    isSignedIn = true
    return respond('signedIn')
  },
  signOut: async () => {
    isSignedIn = false
    await respond(undefined)
  },
  getMember: () => respond(savedMember),
  saveMember: async (conditions) => {
    await respond(undefined)
    savedMember = conditions
    return savedMember
  },
  deleteAccount: async () => {
    await respond(undefined)
    savedMember = null
    isSignedIn = false
  },
  listSchools: () => respond(fakeSchools),
  listRegionGroups: () => respond(fakeRegionGroups),
  listNotices: () => respond(buildFakeNotices(new Date())),
  getNotice: async (noticeId) => {
    const notice = buildFakeNotices(new Date()).find(({ id }) => id === noticeId)
    return respond(notice ? { status: 'found', notice } : { status: 'deleted' })
  },
  sendInquiry: () => respond(undefined),
}
