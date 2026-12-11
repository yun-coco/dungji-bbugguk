import { describe, expect, it } from 'vitest'
import { loadScripts } from './loadScripts.ts'

const gs = loadScripts()
const plain = <T>(value: T): T => JSON.parse(JSON.stringify(value))

const kst = (text: string) => Date.parse(text.replace(' ', 'T') + '+09:00')

/** 실험 기간 2027-01-04 00:00 ~ 2027-01-18 00:00 KST */
const config = gs.parseConfig([
  ['항목', '값'],
  ['experiment_start', '2027-01-04 00:00'],
  ['experiment_end', '2027-01-18 00:00'],
])

/** 가짜 Amplitude 응답 */
const response = (values: number[], labels?: unknown[]) => ({
  data: {
    seriesCollapsed: values.map((value) => [{ setId: '', value }]),
    seriesLabels: labels ?? values.map(() => 0),
  },
})

describe('조회 계획 (T09.c)', () => {
  it('첫날이 끝나기 전에는 조회하지 않는다', () => {
    expect(plain(gs.planMetricQueries(config, kst('2027-01-04 23:00')))).toMatchObject({
      ok: false,
    })
  })

  it('전일 완료일까지 날짜마다 시작일부터의 누적 기간을 조회한다', () => {
    const plan = plain(gs.planMetricQueries(config, kst('2027-01-07 09:00')))
    expect(plan.startDate).toBe('20270104')
    expect(plan.cutoffs.map((day: { date: string }) => day.date)).toEqual([
      '20270104',
      '20270105',
      '20270106',
    ])
    expect(gs.formatKst(plan.cutoffs[2].cutoff)).toBe('2027-01-07 00:00:00')
  })

  it('종료 후에는 실험 기간만 조회하고 결과가 바뀌지 않는다', () => {
    const atEnd = plain(gs.planMetricQueries(config, kst('2027-01-18 09:00')))
    const later = plain(gs.planMetricQueries(config, kst('2027-02-20 09:00')))
    expect(later).toEqual(atEnd)
    expect(atEnd.cutoffs).toHaveLength(14)
    expect(atEnd.cutoffs[13].date).toBe('20270117')
  })

  it('시작·종료가 KST 0시가 아니면 조회하지 않는다', () => {
    const odd = gs.parseConfig([
      ['항목', '값'],
      ['experiment_start', '2027-01-04 09:00'],
      ['experiment_end', '2027-01-18 09:00'],
    ])
    expect(plain(gs.planMetricQueries(odd, kst('2027-01-10 09:00')))).toMatchObject({ ok: false })
  })
})

describe('집계 수집 (T09, T09.c)', () => {
  const plan = gs.planMetricQueries(config, kst('2027-01-06 09:00'))

  it('날짜별 누적 고유 방문자는 일별 값을 더하지 않고 기간 전체 고유 값을 쓴다', () => {
    const queries: string[] = []
    const rows = plain(
      gs.collectMetrics(
        plan,
        config,
        (query: string) => {
          queries.push(decodeURIComponent(query))
          return query.includes('group_by')
            ? response(
                [3, 1],
                // 실제 응답 형식(2026-12-10 beta 확인): 그룹 값을 "; "로 이은 한 문자열
                [
                  [0, 'instagram; paid_social'],
                  [0, '(none); (none)'],
                ],
              )
            : response([4])
        },
        kst('2027-01-06 09:00'),
      ),
    )
    // 날짜별 누적: start=20270104, end=각 날짜
    expect(queries[0]).toContain('start=20270104&end=20270104')
    expect(queries[1]).toContain('start=20270104&end=20270105')
    const visitors = rows.filter((row: unknown[]) => row[4] === 'visitors' && row[5] === 'all')
    expect(visitors.map((row: unknown[]) => [row[3], row[6]])).toEqual([
      ['2027-01-05 00:00:00', 4],
      ['2027-01-06 00:00:00', 4],
    ])
    const grouped = rows.filter(
      (row: unknown[]) => row[4] === 'visitors:first_utm_source/first_utm_medium',
    )
    expect(grouped.map((row: unknown[]) => [row[5], row[6]])).toEqual([
      ['instagram/paid_social', 3],
      ['unknown/unknown', 1],
    ])
  })

  it('조회가 하나라도 실패하면 예외를 던진다(이전 snapshot은 호출한 쪽이 보존)', () => {
    let calls = 0
    expect(() =>
      gs.collectMetrics(
        plan,
        config,
        () => {
          calls += 1
          if (calls === 3) throw new Error('Amplitude 응답 429')
          return response([1])
        },
        kst('2027-01-06 09:00'),
      ),
    ).toThrow('429')
  })

  it('응답 형식이 다르면 실패로 본다', () => {
    expect(() => gs.parseSegmentationResponse({ data: {} }, false)).toThrow()
  })

  it('한 번도 들어온 적 없는 이벤트는 0건이고, 그 밖의 오류 응답은 실패다', () => {
    const notFound = gs.interpretAmplitudeResponse(400, {
      error: { metadata: { reason: 'event_type_not_found' } },
    })
    expect(plain(gs.parseSegmentationResponse(notFound, false))).toEqual([['all', 0]])
    expect(plain(gs.parseSegmentationResponse(notFound, true))).toEqual([])
    expect(() => gs.interpretAmplitudeResponse(429, null)).toThrow('429')
    expect(() =>
      gs.interpretAmplitudeResponse(400, { error: { metadata: { reason: 'invalid' } } }),
    ).toThrow('400')
  })
})
