import { describe, expect, it } from 'vitest'
import { loadScripts } from './loadScripts.ts'

const gs = loadScripts()
const plain = <T>(value: T): T => JSON.parse(JSON.stringify(value))

const headers: string[] = plain(gs.VALID_SIGNUP_HEADERS)

const config = gs.parseConfig([
  ['항목', '값'],
  ['experiment_start', '2027-01-04 00:00'],
  ['experiment_end', '2027-01-18 00:00'],
])

/** valid_signups 한 행(시트 표시 값처럼 TRUE/FALSE 문자열) */
function signup(values: Record<string, string>): string[] {
  const base: Record<string, string> = {
    submission_id: 'id',
    submitted_at_kst: '2027-01-05 10:00:00',
    academic_status: '재학중',
    first_utm_source: 'instagram',
    first_utm_medium: 'paid_social',
    first_utm_content: 'ad_image_a',
    normalized_university: '경희대학교',
    is_in_period: 'TRUE',
    is_valid_response: 'TRUE',
    is_unique_applicant: 'TRUE',
    is_unique_university_interest: 'TRUE',
  }
  const merged = { ...base, ...values }
  return headers.map((name) => merged[name] ?? '')
}

/** analytics_metrics 한 행 */
function metric(cutoff: string, name: string, segment: string, value: number): unknown[] {
  return [
    'amplitude',
    '2027-01-04 00:00:00',
    '2027-01-18 00:00:00',
    cutoff,
    name,
    segment,
    value,
    '',
    'ok',
  ]
}

/** 대시보드에서 첫 칸이 label인 행을 찾는다. */
function find(rows: unknown[][], label: string): unknown[] {
  const row = rows.find((item) => item[0] === label)
  if (!row) throw new Error(`${label} 행 없음`)
  return row
}

const status = { lastSuccessKst: '2027-01-07 09:00:00', lastError: '' }

describe('대시보드 (T09.c)', () => {
  it('확정한 전체 KPI는 원본 삭제 후 생성한 대시보드와 독립적이다', () => {
    const cutoff = '2027-01-18 00:00:00'
    const metrics = [metric(cutoff, 'visitors', 'all', 10)]
    const now = Date.parse('2027-01-18T09:00:00+09:00')
    const before = gs.buildDashboard([signup({})], metrics, [], config, status)
    const snapshot = plain(gs.buildFinalExperimentResults(before, config, now))
    const after = plain(gs.buildDashboard([], metrics, [], config, status))

    expect(find(snapshot, '유효 신청자')[1]).toBe(1)
    expect(find(snapshot, '추정 전환율')[1]).toBe(0.1)
    expect(find(after, '유효 신청자')[1]).toBe(0)
    expect(JSON.stringify(snapshot)).not.toContain('경희대학교')
    expect(JSON.stringify(snapshot)).not.toContain('instagram')
  })

  it('진행 중이거나 종료 cutoff 집계가 없으면 확정을 거부한다', () => {
    const end = Date.parse('2027-01-18T00:00:00+09:00')
    const interim = gs.buildDashboard(
      [],
      [metric('2027-01-17 00:00:00', 'visitors', 'all', 10)],
      [],
      config,
      status,
    )

    expect(() => gs.buildFinalExperimentResults(interim, config, end - 1)).toThrow('실험이 끝난 뒤')
    expect(() => gs.buildFinalExperimentResults(interim, config, end)).toThrow('전체 실험 기간')
  })

  it('공식 KPI는 분석 집계의 마지막 cutoff 전 신청만 센다', () => {
    const rows = plain(
      gs.buildDashboard(
        [
          signup({ submission_id: 'a', submitted_at_kst: '2027-01-05 10:00:00' }),
          signup({ submission_id: 'b', submitted_at_kst: '2027-01-06 23:59:59' }),
          signup({ submission_id: 'late', submitted_at_kst: '2027-01-07 08:00:00' }),
        ],
        [
          metric('2027-01-06 00:00:00', 'visitors', 'all', 5),
          metric('2027-01-07 00:00:00', 'visitors', 'all', 10),
        ],
        [],
        config,
        status,
      ),
    )
    expect(find(rows, '순방문자')[1]).toBe(10)
    expect(find(rows, '유효 신청자')[1]).toBe(2)
    expect(find(rows, '추정 전환율')[1]).toBe(0.2)
    expect(find(rows, '기간 안 유효 신청자(지금까지)')[1]).toBe(3)
    expect(find(rows, '진행일 / 14')[1]).toBe(3)
    // 일별 누적도 각 날짜 cutoff 기준
    expect(find(rows, '2027-01-05').slice(1, 4)).toEqual([5, 1, 0.2])
  })

  it('분모가 0이면 빈칸, 100%를 넘으면 점검 표시를 한다', () => {
    const zero = plain(
      gs.buildDashboard(
        [signup({})],
        [metric('2027-01-06 00:00:00', 'visitors', 'all', 0)],
        [],
        config,
        status,
      ),
    )
    expect(find(zero, '추정 전환율')[1]).toBe('')
    const over = plain(
      gs.buildDashboard(
        [signup({ submission_id: 'a' }), signup({ submission_id: 'b' })],
        [metric('2027-01-06 00:00:00', 'visitors', 'all', 1)],
        [],
        config,
        status,
      ),
    )
    expect(find(over, '추정 전환율')[2]).toContain('점검 필요')
  })

  it('종료 후 신청은 실험 KPI와 따로 센다', () => {
    const rows = plain(
      gs.buildDashboard(
        [
          signup({ submission_id: 'in' }),
          signup({
            submission_id: 'after',
            submitted_at_kst: '2027-01-20 10:00:00',
            is_in_period: 'FALSE',
            is_unique_applicant: 'FALSE',
            is_unique_university_interest: 'FALSE',
          }),
        ],
        [metric('2027-01-18 00:00:00', 'visitors', 'all', 10)],
        [],
        config,
        status,
      ),
    )
    expect(find(rows, '유효 신청자')[1]).toBe(1)
    expect(find(rows, '종료 후 유효 응답 수(실험 제외)')[1]).toBe(1)
  })

  it('채널별 광고비로 CPA와 방문 비용을 계산하고, 집계 전이면 KPI 대신 안내를 보인다', () => {
    const rows = plain(
      gs.buildDashboard(
        [signup({})],
        [
          metric('2027-01-06 00:00:00', 'visitors', 'all', 4),
          metric(
            '2027-01-06 00:00:00',
            'visitors:first_utm_source/first_utm_medium',
            'instagram/paid_social',
            4,
          ),
        ],
        [
          ['2027-01-05', 'instagram', 'paid_social', 'ad_image_a', 10000],
          ['2027-01-06', 'instagram', 'paid_social', 'ad_image_a', 5000],
        ],
        config,
        status,
      ),
    )
    // 1월 6일 지출은 cutoff(1월 6일 0시) 뒤라 제외
    expect(find(rows, 'instagram/paid_social').slice(1, 8)).toEqual([
      4,
      1,
      0.25,
      '',
      10000,
      10000,
      2500,
    ])
    const empty = plain(gs.buildDashboard([signup({})], [], [], config, status))
    expect(find(empty, '기준 시각')[1]).toContain('아직 없습니다')
  })
})
