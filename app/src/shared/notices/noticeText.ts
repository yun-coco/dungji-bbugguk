import type { Notice } from '@/shared/api/types'
import {
  formatMonthDay,
  formatWeekday,
  toKoreanDate,
  toKoreanTime,
} from '@/shared/notices/koreanDate'

/** 목록에 쓰는 신청 기간. "12.24 ~ 12.31", 마감일을 모르면 "12.20부터". */
export function formatPeriod({ applyStartDate, deadlineDate }: Notice) {
  if (applyStartDate && deadlineDate) {
    return `${formatMonthDay(applyStartDate)} ~ ${formatMonthDay(deadlineDate)}`
  }
  if (applyStartDate) return `${formatMonthDay(applyStartDate)}부터`
  if (deadlineDate) return `${formatMonthDay(deadlineDate)}까지`
  return '신청 기간 미확인'
}

/** 상세에 쓰는 신청 기간. 마감일의 요일과, 알고 있으면 시각까지 붙인다. */
export function formatDetailPeriod(notice: Notice) {
  const { applyStartDate, applyStartTime, deadlineDate, deadlineTime } = notice
  if (!deadlineDate) {
    return applyStartDate && applyStartTime
      ? `${formatMonthDay(applyStartDate)} ${applyStartTime}부터`
      : formatPeriod(notice)
  }

  const deadline = [`${formatMonthDay(deadlineDate)}(${formatWeekday(deadlineDate)})`, deadlineTime]
    .filter(Boolean)
    .join(' ')
  if (!applyStartDate) return `${deadline}까지`
  const start = [formatMonthDay(applyStartDate), applyStartTime].filter(Boolean).join(' ')
  return `${start} ~ ${deadline}`
}

/** 비용. 모르면 가격 미확인. */
export function formatCost({ costText }: Notice) {
  return costText ?? '가격 미확인'
}

/** 시설 위치. 여러 곳이면 겹치지 않게 모두 적고, 모르면 위치 미확인. */
export function formatLocation({ facilities }: Notice) {
  const labels = facilities.flatMap(({ addressLabel }) => addressLabel ?? [])
  return [...new Set(labels)].join(', ') || '위치 미확인'
}

/** 모집 지역. 기숙사는 해당 없음, 확인 전이면 모집 지역 미확인. */
export function formatRecruitRegions({ regionStatus, recruitRegions }: Notice) {
  if (regionStatus === 'not_applicable') return '해당 없음'
  if (regionStatus === 'unverified') return '모집 지역 미확인'
  return recruitRegions.map(({ label }) => label).join(', ')
}

/** 대상 학교. 지역학사처럼 공고에 연결된 학교가 없으면 원문에서 확인하게 한다. */
export function formatSchools({ schools }: Notice) {
  return schools.map(({ name }) => name).join(', ') || '원문에서 확인'
}

/** 확인 시각을 "12.28 09:12"로 쓴다. */
export function formatCheckedAt(instant: Date) {
  return `${formatMonthDay(toKoreanDate(instant))} ${toKoreanTime(instant)}`
}
