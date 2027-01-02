import { buildFacilityPins, filterNotices, pickPinNotice } from '@/features/search/noticeFilter'
import type { Facility, Notice, RecruitRegion, Region } from '@/shared/api/types'

const now = new Date('2026-12-28T12:00:00+09:00')
const yeosu: Region = { code: 'yeosu', label: '전남 여수시', sidoCode: 'jeonnam' }
const jeonnam: RecruitRegion = { level: 'sido', code: 'jeonnam', label: '전남' }

/** 위치를 아는 지역학사 */
function createFacility(values: Partial<Facility> = {}): Facility {
  return {
    id: 'hall',
    type: 'local_hall',
    name: '나래학사',
    schoolId: null,
    addressLabel: '서울 동대문구',
    coordinates: { latitude: 37.5, longitude: 127 },
    homepageUrl: null,
    photoUrls: [],
    ...values,
  }
}

/** 접수 중인 지역학사 공고 */
function createNotice(values: Partial<Notice> & Pick<Notice, 'id'>): Notice {
  return {
    title: values.id,
    applyStartDate: '2026-12-20',
    applyStartTime: null,
    deadlineDate: '2026-12-31',
    deadlineTime: null,
    costText: null,
    facilities: [createFacility()],
    schools: [],
    regionStatus: 'confirmed',
    recruitRegions: [],
    postedDate: '2026-12-20',
    sourceUrl: 'https://example.com',
    lastCheckedAt: '2026-12-28T09:12:00+09:00',
    ...values,
  }
}

/** 조건에 맞는 공고 ID */
function findIds(notices: Notice[], filter: Partial<Parameters<typeof filterNotices>[1]> = {}) {
  return filterNotices(
    notices,
    { schoolId: 'gaon', region: null, includesClosed: false, ...filter },
    now,
  ).map(({ id }) => id)
}

describe('검색 조건', () => {
  test('기숙사는 고른 학교만, 지역학사는 학교와 상관없이 보인다', () => {
    const dormitory = createFacility({ type: 'dormitory' })
    const notices = [
      createNotice({
        id: 'mine',
        facilities: [dormitory],
        schools: [{ id: 'gaon', name: '가온대학교' }],
      }),
      createNotice({
        id: 'other',
        facilities: [dormitory],
        schools: [{ id: 'nuri', name: '누리대학교' }],
      }),
      createNotice({ id: 'hall' }),
    ]
    expect(findIds(notices)).toEqual(['mine', 'hall'])
  })

  test.each<[string, Partial<Notice>, boolean]>([
    ['같은 시·군·구', { recruitRegions: [{ ...jeonnam, level: 'sigungu', code: 'yeosu' }] }, true],
    ['상위 시·도', { recruitRegions: [jeonnam] }, true],
    ['전국', { recruitRegions: [{ ...jeonnam, level: 'nation', code: 'nation' }] }, true],
    [
      '같은 시·도의 다른 시',
      { recruitRegions: [{ ...jeonnam, level: 'sigungu', code: 'suncheon' }] },
      false,
    ],
    ['모집 지역 미확인', { regionStatus: 'unverified' }, false],
  ])('여수시를 고르면 모집 지역이 %s인 공고: %s', (_, values, isFound) => {
    expect(findIds([createNotice({ id: 'hall', ...values })], { region: yeosu })).toHaveLength(
      isFound ? 1 : 0,
    )
  })

  test('마감 공고는 마감 포함을 켤 때만, 게시일 최신순으로 보인다', () => {
    const notices = [
      createNotice({ id: 'closed', deadlineDate: '2026-12-12', postedDate: '2026-12-01' }),
      createNotice({ id: 'unknown', deadlineDate: null, postedDate: '2026-12-20' }),
      createNotice({ id: 'soon', applyStartDate: '2027-01-05', postedDate: '2026-12-22' }),
    ]
    expect(findIds(notices)).toEqual(['soon', 'unknown'])
    expect(findIds(notices, { includesClosed: true })).toEqual(['soon', 'unknown', 'closed'])
  })
})

describe('지도 핀', () => {
  const closed = createNotice({ id: 'closed', deadlineDate: '2026-12-12' })

  test('진행 중인 공고가 있으면 마감 공고는 핀에서 빠진다', () => {
    const pins = buildFacilityPins([closed, createNotice({ id: 'open' })], now)
    expect(pins).toHaveLength(1)
    expect(pins[0]?.notices.map(({ id }) => id)).toEqual(['open'])
  })

  test('마감 공고만 있으면 마감 공고를 연다', () => {
    expect(buildFacilityPins([closed], now)[0]?.notices).toEqual([closed])
  })

  test('위치를 모르는 시설에는 핀이 없다', () => {
    const facilities = [createFacility({ coordinates: null })]
    expect(buildFacilityPins([createNotice({ id: 'hidden', facilities })], now)).toEqual([])
  })

  test('마감이 가까운 접수 중 공고를 대표로 보여 준다', () => {
    const notices = [
      createNotice({ id: 'soon', applyStartDate: '2026-12-29' }),
      createNotice({ id: 'later', deadlineDate: '2027-01-10' }),
      createNotice({ id: 'sooner', deadlineDate: '2026-12-30' }),
    ]
    expect(pickPinNotice(notices, now)?.id).toBe('sooner')
  })
})
