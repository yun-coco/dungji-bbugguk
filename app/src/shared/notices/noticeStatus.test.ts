import { getNoticeStatus } from '@/shared/notices/noticeStatus'

const noSchedule = {
  applyStartDate: null,
  applyStartTime: null,
  deadlineDate: null,
  deadlineTime: null,
}

/** 한국 시각으로 지금을 정한다. */
function koreanTime(value: string) {
  return new Date(`${value}:00+09:00`)
}

describe('모집 상태 계산', () => {
  const schedule = { ...noSchedule, applyStartDate: '2026-12-24', deadlineDate: '2026-12-31' }

  test.each([
    ['접수 시작 전날', '2026-12-23T23:59', 'soon', '시작 D-1', '접수 예정'],
    ['접수 시작일 0시', '2026-12-24T00:00', 'closing', '마감 D-7', '접수 중'],
    ['마감 3일 전', '2026-12-28T09:00', 'closing', '마감 D-3', '접수 중'],
    ['마감 당일 마지막 1분', '2026-12-31T23:59', 'closing', '마감 D-day', '접수 중'],
    ['마감 다음 날 0시', '2027-01-01T00:00', 'closed', '마감', '접수 종료'],
  ])('%s', (_, now, kind, label, stage) => {
    expect(getNoticeStatus(schedule, koreanTime(now))).toEqual({ kind, label, stage })
  })

  test.each([
    ['시작 시각 전', '2026-12-24T09:59', '시작 D-day'],
    ['시작 시각', '2026-12-24T10:00', '마감 D-7'],
    ['마감 시각 전', '2026-12-31T17:59', '마감 D-day'],
    ['마감 시각', '2026-12-31T18:00', '마감'],
  ])('시각을 알면 그 시각에 바뀐다: %s', (_, now, label) => {
    const timedSchedule = { ...schedule, applyStartTime: '10:00', deadlineTime: '18:00' }
    expect(getNoticeStatus(timedSchedule, koreanTime(now)).label).toBe(label)
  })

  test('마감일을 모르면 접수를 시작한 뒤 마감 미확인이다', () => {
    const rolling = { ...noSchedule, applyStartDate: '2026-12-20' }
    expect(getNoticeStatus(rolling, koreanTime('2026-12-19T12:00')).label).toBe('시작 D-1')
    expect(getNoticeStatus(rolling, koreanTime('2026-12-20T12:00')).label).toBe('마감 미확인')
  })

  test('일정을 전혀 모르면 접수 중이라고 말하지 않는다', () => {
    expect(getNoticeStatus(noSchedule, koreanTime('2026-12-20T12:00'))).toEqual({
      kind: 'unknown',
      label: '마감 미확인',
      stage: null,
    })
  })
})
