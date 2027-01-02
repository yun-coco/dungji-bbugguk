import type { PostValues, Recruitment } from './requests.ts'

/** 운영자가 확인해야 하는 이유. 규칙은 docs/app/MVP/5. CRAWLING.md의 "원문 분석과 확인"을 따른다. */
export type ReviewReason =
  'missing_evidence' | 'uncertain' | 'date_order' | 'weekday_mismatch' | 'attachment_unreadable'

type WrittenDate = { year?: number; month?: number; day: number; weekday?: string }

const weekdays = '일월화수목금토'
const separator = '\\s*[년월.\\-/]\\s*'
// "2027년 1월 7일(목)", "'27. 1. 7.(목)", "1/7(목)"과, 기간의 뒤쪽처럼 달을 생략한 "8일(금)"
const datePattern = new RegExp(
  `(?<![\\d:])(?:(?:(\\d{4}|\\d{2})${separator})?(\\d{1,2})${separator})?(\\d{1,2})(?![\\d:])\\s*일?\\s*\\.?` +
    `(?:\\s*\\(\\s*([${weekdays}])(?:요일)?(?=[\\s),~])|\\s*([${weekdays}])요일)?`,
  'g',
)

/** 문장에 적힌 날짜를 찾는다. 연도나 달을 생략했으면 바로 앞 날짜의 것을 쓴다. */
function findWrittenDates(text: string): WrittenDate[] {
  const dates: WrittenDate[] = []
  let year: number | undefined
  let month: number | undefined
  for (const [, yearText, monthText, dayText, inBrackets, spelledOut] of text.matchAll(
    datePattern,
  )) {
    const weekday = inBrackets ?? spelledOut
    // 달도 요일도 없는 숫자는 날짜가 아닐 수 있다.
    if (!monthText && !weekday) continue
    if (yearText) year = Number(yearText) + (yearText.length === 2 ? 2000 : 0)
    if (monthText) month = Number(monthText)
    dates.push({ year, month, day: Number(dayText), weekday })
  }
  return dates
}

/** 연도를 모르면 기준일과 가장 가까운 해로 본다. 없는 날짜면 null이다. */
function toDate({ year, month, day }: WrittenDate, reference: string): Date | null {
  if (month === undefined) return null
  const base = new Date(reference)
  const candidates =
    year === undefined ? [-1, 0, 1].map((gap) => base.getUTCFullYear() + gap) : [year]
  return (
    candidates
      .map((candidate) => new Date(Date.UTC(candidate, month - 1, day)))
      .filter((date) => date.getUTCMonth() === month - 1 && date.getUTCDate() === day)
      .sort((a, b) => Math.abs(+a - +base) - Math.abs(+b - +base))[0] ?? null
  )
}

/** 근거 문장에 적힌 요일이 실제 요일과 모두 맞는지 확인한다. */
export function hasMatchingWeekdays(evidence: string, reference: string) {
  return findWrittenDates(evidence)
    .filter(({ weekday }) => weekday !== undefined)
    .every((written) => {
      const date = toDate(written, reference)
      return date !== null && weekdays[date.getUTCDay()] === written.weekday
    })
}

/** 채운 날짜가 근거 문장에 실제로 적혀 있는지 확인한다. */
export function mentionsDate(evidence: string, date: string) {
  const [, month, day] = date.split('-').map(Number)
  const months = findWrittenDates(evidence).flatMap((written) => written.month ?? [])
  return (
    new RegExp(`(?<!\\d)0?${day}(?!\\d)`).test(evidence) &&
    (months.length === 0 || months.includes(month!))
  )
}

/** 접수 시작이 마감보다 늦은지 확인한다. 같은 날이면 시각까지 본다. */
function isOutOfOrder(values: PostValues) {
  const { applyStartDate, applyStartTime, deadlineDate, deadlineTime } = values
  if (applyStartDate === null || deadlineDate === null) return false
  if (applyStartDate !== deadlineDate) return applyStartDate > deadlineDate
  return applyStartTime !== null && deadlineTime !== null && applyStartTime >= deadlineTime
}

/** 읽은 값에서 운영자 확인이 필요한 이유를 모두 찾는다. 비어 있으면 바로 게시한다. */
export function findReviewReasons(recruitment: Recruitment, values: PostValues): ReviewReason[] {
  const { applyStart, deadline, cost, enrollmentStatuses, schools, regions, cancellation } =
    recruitment
  const reasons = new Set<ReviewReason>()

  const filled = [applyStart, deadline, cost, enrollmentStatuses, schools, regions, cancellation]
  if (filled.some((item) => item !== null && !item.evidence)) reasons.add('missing_evidence')

  for (const schedule of [applyStart, deadline]) {
    if (!schedule?.evidence) continue
    if (!mentionsDate(schedule.evidence, schedule.date)) reasons.add('missing_evidence')
    if (!hasMatchingWeekdays(schedule.evidence, schedule.date)) reasons.add('weekday_mismatch')
  }
  if (isOutOfOrder(values)) reasons.add('date_order')
  if (recruitment.uncertainFields.length > 0) reasons.add('uncertain')
  if (recruitment.attachment === 'unreadable') reasons.add('attachment_unreadable')
  return [...reasons]
}
