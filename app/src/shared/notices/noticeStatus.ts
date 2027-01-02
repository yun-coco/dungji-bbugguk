import type { Notice } from '@/shared/api/types'
import { countDays, toKoreanDate, toKoreanTime } from '@/shared/notices/koreanDate'
import type { StatusKind } from '@/shared/ui/StatusBadge'

export type NoticeStatus = {
  kind: StatusKind
  /** "마감 D-3"처럼 목록과 핀에 쓰는 글자 */
  label: string
  /** 상세에서 상태 옆에 덧붙이는 접수 단계. 알 수 없으면 비운다. */
  stage: '접수 예정' | '접수 중' | '접수 종료' | null
}

type Schedule = Pick<Notice, 'applyStartDate' | 'applyStartTime' | 'deadlineDate' | 'deadlineTime'>

/** 남은 날을 "D-3"으로, 당일은 "D-day"로 쓴다. */
function formatDaysLeft(today: string, date: string) {
  const daysLeft = countDays(today, date)
  return daysLeft === 0 ? 'D-day' : `D-${daysLeft}`
}

/** 접수 일정과 지금 시각으로 모집 상태를 계산한다. 시각을 모르는 마감일은 그날 끝까지로 본다. */
export function getNoticeStatus(schedule: Schedule, now: Date): NoticeStatus {
  const { applyStartDate, applyStartTime, deadlineDate, deadlineTime } = schedule
  const today = toKoreanDate(now)
  const time = toKoreanTime(now)

  const isClosed =
    deadlineDate !== null &&
    (deadlineDate < today ||
      (deadlineDate === today && deadlineTime !== null && deadlineTime <= time))
  if (isClosed) return { kind: 'closed', label: '마감', stage: '접수 종료' }

  const isBeforeStart =
    applyStartDate !== null &&
    (applyStartDate > today ||
      (applyStartDate === today && applyStartTime !== null && applyStartTime > time))
  if (isBeforeStart) {
    return {
      kind: 'soon',
      label: `시작 ${formatDaysLeft(today, applyStartDate)}`,
      stage: '접수 예정',
    }
  }

  const stage = applyStartDate === null ? null : '접수 중'
  if (deadlineDate === null) return { kind: 'unknown', label: '마감 미확인', stage }
  return { kind: 'closing', label: `마감 ${formatDaysLeft(today, deadlineDate)}`, stage }
}
