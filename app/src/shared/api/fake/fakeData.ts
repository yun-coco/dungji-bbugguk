import { Image } from 'react-native'

import type { Facility, Notice, RecruitRegion, RegionGroup, School } from '@/shared/api/types'
import { addDays, toKoreanDate } from '@/shared/notices/koreanDate'

const gaonSchool: School = {
  id: 'school-gaon',
  name: '가온대학교',
  coordinates: { latitude: 37.589, longitude: 127.005 },
}
const nuriSchool: School = {
  id: 'school-nuri',
  name: '누리대학교',
  coordinates: { latitude: 37.561, longitude: 126.94 },
}
const daonSchool: School = {
  id: 'school-daon',
  name: '다온대학교',
  coordinates: null,
}

/** 지어낸 학교. 다온대학교는 공고가 없어 결과 없음 화면을 볼 수 있다. */
export const fakeSchools: readonly School[] = [gaonSchool, nuriSchool, daonSchool]

/** 시·도 하나와 시·군·구를 만든다. 코드는 가짜이며 서버를 연결할 때 법정동코드로 바뀐다. */
function regionGroup(code: string, name: string, shortName: string, names: string[]): RegionGroup {
  return {
    code,
    name,
    regions: names.map((regionName) => ({
      code: `${code}-${regionName}`,
      label: `${shortName} ${regionName}`,
      sidoCode: code,
    })),
  }
}

/** 고르는 화면을 확인할 만큼만 담은 지역 */
export const fakeRegionGroups: readonly RegionGroup[] = [
  regionGroup('gangwon', '강원특별자치도', '강원', ['강릉시', '원주시', '춘천시', '양양군']),
  regionGroup('jeonbuk', '전북특별자치도', '전북', ['군산시', '남원시', '전주시', '고창군']),
  regionGroup('jeonnam', '전라남도', '전남', [
    '광양시',
    '나주시',
    '목포시',
    '순천시',
    '여수시',
    '강진군',
    '고흥군',
    '곡성군',
    '구례군',
    '담양군',
    '무안군',
    '보성군',
    '신안군',
    '영광군',
    '영암군',
    '완도군',
    '장성군',
    '장흥군',
    '진도군',
    '함평군',
    '해남군',
    '화순군',
  ]),
  regionGroup('gyeongbuk', '경상북도', '경북', ['구미시', '문경시', '포항시', '영덕군']),
]

const homepageUrl = 'https://dorm.example.ac.kr'

/** 지어낸 시설 하나를 만든다. */
function facility(values: Pick<Facility, 'id' | 'name'> & Partial<Facility>): Facility {
  return {
    type: 'local_hall',
    schoolId: null,
    addressLabel: null,
    coordinates: null,
    homepageUrl,
    photoUrls: [],
    ...values,
  }
}

/** 오늘을 기준으로 지어낸 공고를 만든다. 언제 켜도 모든 모집 상태가 보인다. */
export function buildFakeNotices(now: Date): readonly Notice[] {
  const today = toKoreanDate(now)
  const photoUrl = Image.resolveAssetSource(require('./dorm-photo.png'))?.uri

  const gaonDormitory = facility({
    id: 'facility-gaon',
    type: 'dormitory',
    schoolId: gaonSchool.id,
    name: '가온대 기숙사',
    addressLabel: '서울 성북구',
    coordinates: { latitude: 37.604, longitude: 127.018 },
    photoUrls: photoUrl ? [photoUrl] : [],
  })
  const nuriDormitory = facility({
    id: 'facility-nuri',
    type: 'dormitory',
    schoolId: nuriSchool.id,
    name: '누리대 기숙사',
    addressLabel: '서울 마포구',
    coordinates: { latitude: 37.566, longitude: 126.955 },
  })
  const naraeHall = facility({
    id: 'facility-narae',
    name: '나래학사',
    addressLabel: '서울 동대문구',
    coordinates: { latitude: 37.586, longitude: 127.06 },
  })
  const dasomHall = facility({ id: 'facility-dasom', name: '다솜학사', homepageUrl: null })
  const raonHall = facility({
    id: 'facility-raon',
    name: '라온학사',
    addressLabel: '서울 종로구',
    coordinates: { latitude: 37.578, longitude: 126.975 },
  })

  const jeonnam: RecruitRegion = { level: 'sido', code: 'jeonnam', label: '전남' }
  const chuncheon: RecruitRegion = {
    level: 'sigungu',
    code: 'gangwon-춘천시',
    label: '강원 춘천시',
  }

  /** 지역학사 공고의 기본값에 공고마다 다른 값을 덮어쓴다. */
  function notice(
    values: Pick<Notice, 'id' | 'title' | 'facilities' | 'postedDate'> & Partial<Notice>,
  ): Notice {
    return {
      applyStartDate: null,
      applyStartTime: null,
      deadlineDate: null,
      deadlineTime: null,
      costText: null,
      schools: [],
      regionStatus: 'confirmed',
      recruitRegions: [],
      sourceUrl: homepageUrl,
      lastCheckedAt: `${today}T09:12:00+09:00`,
      ...values,
    }
  }

  return [
    notice({
      id: 'notice-gaon-additional',
      title: '가온대학교 기숙사 추가모집',
      facilities: [gaonDormitory],
      schools: [gaonSchool],
      regionStatus: 'not_applicable',
      applyStartDate: addDays(today, -4),
      deadlineDate: addDays(today, 3),
      costText: '월 28만 원',
      postedDate: addDays(today, -4),
    }),
    notice({
      id: 'notice-gaon-regular',
      title: '가온대학교 기숙사 정기모집',
      facilities: [gaonDormitory],
      schools: [gaonSchool],
      regionStatus: 'not_applicable',
      applyStartDate: addDays(today, -40),
      deadlineDate: addDays(today, -30),
      costText: '월 28만 원',
      postedDate: addDays(today, -42),
    }),
    notice({
      id: 'notice-nuri-regular',
      title: '누리대학교 기숙사 정기모집',
      facilities: [nuriDormitory],
      schools: [nuriSchool],
      regionStatus: 'not_applicable',
      applyStartDate: addDays(today, -2),
      deadlineDate: today,
      costText: '학기 120만 원',
      postedDate: addDays(today, -3),
    }),
    notice({
      id: 'notice-narae-regular',
      title: '나래학사 2027년 정기모집',
      facilities: [naraeHall],
      recruitRegions: [jeonnam],
      applyStartDate: addDays(today, 8),
      deadlineDate: addDays(today, 19),
      deadlineTime: '18:00',
      costText: '월 18만 원',
      postedDate: addDays(today, -6),
    }),
    notice({
      id: 'notice-narae-rolling',
      title: '나래학사 빈자리 수시모집',
      facilities: [naraeHall],
      recruitRegions: [jeonnam, chuncheon],
      applyStartDate: addDays(today, -7),
      deadlineDate: addDays(today, 7),
      costText: '월 18만 원',
      postedDate: addDays(today, -7),
    }),
    notice({
      id: 'notice-dasom-rolling',
      title: '다솜학사 수시모집',
      facilities: [dasomHall],
      regionStatus: 'unverified',
      applyStartDate: addDays(today, -8),
      postedDate: addDays(today, -8),
    }),
    notice({
      id: 'notice-raon-regular',
      title: '라온학사 정기모집',
      facilities: [raonHall],
      recruitRegions: [{ level: 'nation', code: 'nation', label: '전국' }],
      applyStartDate: addDays(today, -27),
      deadlineDate: addDays(today, -16),
      costText: '월 22만 원',
      postedDate: addDays(today, -27),
    }),
  ]
}
