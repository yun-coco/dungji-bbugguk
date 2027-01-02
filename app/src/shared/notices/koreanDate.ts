const millisecondsPerDay = 24 * 60 * 60 * 1000
// 한국은 서머타임이 없어 항상 9시간 빠르다.
const koreaOffset = 9 * 60 * 60 * 1000
const weekdays = ['일', '월', '화', '수', '목', '금', '토'] as const

/** 기기 시간대와 상관없이 한국 날짜를 YYYY-MM-DD로 준다. */
export function toKoreanDate(instant: Date) {
  return new Date(instant.getTime() + koreaOffset).toISOString().slice(0, 10)
}

/** 기기 시간대와 상관없이 한국 시각을 HH:mm으로 준다. */
export function toKoreanTime(instant: Date) {
  return new Date(instant.getTime() + koreaOffset).toISOString().slice(11, 16)
}

/** 날짜에 며칠을 더한다. */
export function addDays(date: string, days: number) {
  return new Date(Date.parse(date) + days * millisecondsPerDay).toISOString().slice(0, 10)
}

/** from에서 to까지 남은 날 수. */
export function countDays(from: string, to: string) {
  return Math.round((Date.parse(to) - Date.parse(from)) / millisecondsPerDay)
}

/** "2026-12-31"을 "12.31"로 바꾼다. */
export function formatMonthDay(date: string) {
  const [, month, day] = date.split('-')
  return `${Number(month)}.${Number(day)}`
}

/** 날짜의 요일 한 글자. */
export function formatWeekday(date: string) {
  return weekdays[new Date(date).getUTCDay()]
}
