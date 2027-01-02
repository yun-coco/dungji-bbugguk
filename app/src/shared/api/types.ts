/** 서버가 앱에 주는 값의 모양. 이름은 docs/app/MVP/8. DATA.md의 표를 camelCase로 옮긴 것이다. */

export type Coordinates = {
  latitude: number
  longitude: number
}

export type School = {
  id: string
  name: string
  /** 지도에 내 학교를 표시할 위치. 모르면 표시하지 않는다. */
  coordinates: Coordinates | null
}

/** 학생이 고르는 시·군·구 */
export type Region = {
  code: string
  /** "전남 여수시"처럼 시·도를 붙인 이름 */
  label: string
  /** 속한 시·도. 시·도 전체를 모집하는 공고와 맞춰 볼 때 쓴다. */
  sidoCode: string
}

/** 시·도와 그 안의 시·군·구 */
export type RegionGroup = {
  code: string
  name: string
  regions: readonly Region[]
}

/** 공고의 모집 지역. 전국, 시·도, 시·군·구 중 하나다. */
export type RecruitRegion = {
  level: 'nation' | 'sido' | 'sigungu'
  code: string
  label: string
}

export type Facility = {
  id: string
  type: 'dormitory' | 'local_hall'
  name: string
  /** 대학 기숙사만 있다. */
  schoolId: string | null
  /** "서울 성북구". 모르면 위치 미확인이다. */
  addressLabel: string | null
  /** 확인된 좌표만 온다. 없으면 지도 핀을 만들지 않는다. */
  coordinates: Coordinates | null
  homepageUrl: string | null
  photoUrls: readonly string[]
}

export type Notice = {
  id: string
  title: string
  /** 한국 날짜(YYYY-MM-DD)와 시각(HH:mm). 모르면 null이다. */
  applyStartDate: string | null
  applyStartTime: string | null
  deadlineDate: string | null
  deadlineTime: string | null
  costText: string | null
  facilities: readonly Facility[]
  /** 대상 학교. 지역학사처럼 학교를 가리지 않으면 비어 있다. */
  schools: readonly Pick<School, 'id' | 'name'>[]
  regionStatus: 'confirmed' | 'unverified' | 'not_applicable'
  recruitRegions: readonly RecruitRegion[]
  /** 게시일(YYYY-MM-DD). 원문이 여러 건이면 가장 이른 날이다. */
  postedDate: string
  sourceUrl: string
  /** 원문을 마지막으로 확인한 시각(ISO 8601) */
  lastCheckedAt: string
}

/** 공고 하나를 조회한 결과. 삭제된 공고는 안내만 한다. */
export type NoticeResult = { status: 'found'; notice: Notice } | { status: 'deleted' }

/** 알림 대상을 정하는 학교와 연고지역 */
export type MemberConditions = {
  school: School
  regions: readonly Region[]
}

export type Member = MemberConditions

export type SignInProvider = 'google' | 'apple'
