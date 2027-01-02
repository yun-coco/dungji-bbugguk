import type { Facility, Notice, Region } from '@/shared/api/types'
import { getNoticeStatus } from '@/shared/notices/noticeStatus'

export type NoticeFilter = {
  schoolId: string
  /** null이면 전체 지역 */
  region: Region | null
  includesClosed: boolean
}

/** 대학 기숙사는 고른 학교를 모집하는 공고만, 지역학사는 학교와 상관없이 남긴다. */
function matchesSchool({ facilities, schools }: Notice, schoolId: string) {
  const isDormitory = facilities.some(({ type }) => type === 'dormitory')
  return !isDormitory || schools.some(({ id }) => id === schoolId)
}

/**
 * 지역학사의 모집 지역이 고른 지역이나 그 상위 지역이면 남긴다. 알림 대상과 같은 기준이다.
 * 기숙사는 모집 지역이 없어 거르지 않는다.
 */
function matchesRegion({ regionStatus, recruitRegions }: Notice, region: Region | null) {
  if (region === null || regionStatus === 'not_applicable') return true
  return recruitRegions.some(
    ({ level, code }) =>
      level === 'nation' ||
      (level === 'sido' && code === region.sidoCode) ||
      (level === 'sigungu' && code === region.code),
  )
}

/** 검색 조건에 맞는 공고를 게시일 최신순으로 준다. */
export function filterNotices(notices: readonly Notice[], filter: NoticeFilter, now: Date) {
  return notices
    .filter(
      (notice) =>
        matchesSchool(notice, filter.schoolId) &&
        matchesRegion(notice, filter.region) &&
        (filter.includesClosed || getNoticeStatus(notice, now).kind !== 'closed'),
    )
    .sort((a, b) => b.postedDate.localeCompare(a.postedDate))
}

export type FacilityPin = {
  facility: Facility
  /** 핀을 누르면 열 공고. 진행 중인 공고가 있으면 마감 공고는 빠진다. */
  notices: readonly Notice[]
}

/** 위치가 확인된 시설마다 핀 하나를 만든다. */
export function buildFacilityPins(notices: readonly Notice[], now: Date): FacilityPin[] {
  const noticesByFacility = new Map<string, { facility: Facility; notices: Notice[] }>()
  for (const notice of notices) {
    for (const facility of notice.facilities) {
      if (!facility.coordinates) continue
      const entry = noticesByFacility.get(facility.id) ?? { facility, notices: [] }
      entry.notices.push(notice)
      noticesByFacility.set(facility.id, entry)
    }
  }

  return [...noticesByFacility.values()].map((entry) => {
    const openNotices = entry.notices.filter(
      (notice) => getNoticeStatus(notice, now).kind !== 'closed',
    )
    return openNotices.length > 0 ? { ...entry, notices: openNotices } : entry
  })
}

const urgency = { closing: 0, soon: 1, unknown: 2, closed: 3 } as const

/** 핀에 대표로 보여 줄 공고. 마감이 가까운 접수 중 공고가 먼저다. */
export function pickPinNotice(notices: readonly Notice[], now: Date) {
  return [...notices].sort((a, b) => {
    const kindA = getNoticeStatus(a, now).kind
    const kindB = getNoticeStatus(b, now).kind
    if (kindA !== kindB) return urgency[kindA] - urgency[kindB]
    const dateA = (kindA === 'soon' ? a.applyStartDate : a.deadlineDate) ?? ''
    const dateB = (kindB === 'soon' ? b.applyStartDate : b.deadlineDate) ?? ''
    return dateA.localeCompare(dateB)
  })[0]
}
