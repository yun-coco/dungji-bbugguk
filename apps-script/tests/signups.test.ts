import { describe, expect, it } from 'vitest'
import { loadScripts } from './loadScripts.ts'

const gs = loadScripts()

/** vm 쪽 배열·객체를 비교하기 쉽게 이 쪽 값으로 바꾼다. */
const plain = <T>(value: T): T => JSON.parse(JSON.stringify(value))

/** Tally 원본 탭 제목(시험 폼 vXYp20 기준) */
const HEADER = [
  'Submission ID',
  'Respondent ID',
  'Submitted at',
  '대학교',
  '대학교 이름',
  '현재 어떤 상황인가요?',
  '연고 지역',
  '전화번호',
  '개인정보 수집 및 이용동의',
  '개인정보 수집 및 이용동의 (개인정보 수집 및 이용에 동의합니다. (필수))',
  'Untitled checkboxes field',
  'Untitled checkboxes field (만 14세 이상입니다. (필수))',
  'first_utm_source',
  'first_utm_medium',
  'first_utm_campaign',
  'first_utm_content',
  'cta_source',
]

interface RawInput {
  id: string
  /** KST "YYYY-MM-DD HH:mm:ss". Tally처럼 UTC로 바꿔 넣는다. */
  kst: string
  university?: string
  other?: string
  status?: string
  region?: string
  /** 가상 전화번호(국가번호 없는 010…) */
  phone?: string
  rawPhone?: string
  consent?: boolean
  age14?: boolean
  source?: string
  cta?: string
}

/** KST 시각 문자열을 Tally 원본 형식(UTC "YYYY-MM-DD H:MM:SS")으로 바꾼다. */
function toTallyUtc(kst: string): string {
  const ms = Date.parse(kst.replace(' ', 'T') + '+09:00')
  const date = new Date(ms)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())} ${date.getUTCHours()}:${pad(date.getUTCMinutes())}:${pad(date.getUTCSeconds())}`
}

/** 가상 신청 한 행 */
function raw(input: RawInput): string[] {
  const phone = input.rawPhone ?? '82' + (input.phone ?? '01011110001').slice(1)
  return [
    input.id,
    'resp',
    toTallyUtc(input.kst),
    input.university ?? '경희대학교',
    input.other ?? '',
    input.status ?? '재학중',
    input.region ?? '',
    phone,
    '개인정보 수집 및 이용에 동의합니다. (필수)',
    input.consent === false ? '' : 'TRUE',
    '만 14세 이상입니다. (필수)',
    input.age14 === false ? '' : 'TRUE',
    input.source ?? 'instagram',
    input.source === '' ? '' : 'paid_social',
    input.source === '' ? '' : 'prelaunch',
    input.source === '' ? '' : 'ad_image_a',
    input.cta ?? 'hero',
  ]
}

/** 실험 기간 2027-01-04 00:00 ~ 2027-01-18 00:00 KST(14일) */
function config(extra: string[][] = []) {
  return gs.parseConfig([
    ['항목', '값', '값2'],
    ['experiment_start', '2027-01-04 00:00', ''],
    ['experiment_end', '2027-01-18 00:00', ''],
    ['test_phones', '01099990000', ''],
    ['test_utm_sources', 'poc_test', ''],
    ['university_alias', '경희대', '경희대학교'],
    ...extra,
  ])
}

type Row = Record<string, unknown>

/** cleanSignups 결과를 제출 ID별 객체로 만든다. */
function clean(rows: string[][], extra: string[][] = []): Record<string, Row> {
  const result = plain(gs.cleanSignups([HEADER, ...rows], config(extra)))
  expect(result.missingColumns).toEqual([])
  const headers: string[] = plain(gs.VALID_SIGNUP_HEADERS)
  const byId: Record<string, Row> = {}
  for (const row of result.rows as unknown[][]) {
    byId[String(row[0])] = Object.fromEntries(headers.map((name, i) => [name, row[i]]))
  }
  return byId
}

describe('신청 정제 (T08, 데이터 fixture)', () => {
  it('같은 번호·같은 대학 2회는 신청자 1, 관심 1이다', () => {
    const rows = clean([
      raw({ id: 'a1', kst: '2027-01-05 10:00:00' }),
      raw({ id: 'a2', kst: '2027-01-06 10:00:00' }),
    ])
    expect(rows.a1).toMatchObject({
      is_unique_applicant: true,
      is_unique_university_interest: true,
    })
    expect(rows.a2).toMatchObject({
      is_valid_response: true,
      is_unique_applicant: false,
      is_unique_university_interest: false,
    })
  })

  it('같은 번호·다른 대학은 신청자 1, 관심 2다', () => {
    const rows = clean([
      raw({ id: 'a1', kst: '2027-01-05 10:00:00' }),
      raw({ id: 'a2', kst: '2027-01-06 10:00:00', university: '연세대학교' }),
    ])
    expect(rows.a2).toMatchObject({
      is_unique_applicant: false,
      is_unique_university_interest: true,
    })
  })

  it('시작 시각은 포함하고 종료 시각은 제외한다(KST 자정)', () => {
    const rows = clean([
      raw({ id: 'start', kst: '2027-01-04 00:00:00', phone: '01011110001' }),
      raw({ id: 'before', kst: '2027-01-03 23:59:59', phone: '01011110002' }),
      raw({ id: 'end', kst: '2027-01-18 00:00:00', phone: '01011110003' }),
      raw({ id: 'last', kst: '2027-01-17 23:59:59', phone: '01011110004' }),
    ])
    expect(rows.start.is_in_period).toBe(true)
    expect(rows.before.is_in_period).toBe(false)
    expect(rows.end.is_in_period).toBe(false)
    expect(rows.last.is_in_period).toBe(true)
    expect(rows.start.submitted_at_kst).toBe('2027-01-04 00:00:00')
  })

  it('기간 밖에서 먼저 신청한 번호도 기간 안 첫 신청은 실험 신청자이고, 출시 대상에는 기간 밖 신청이 들어간다', () => {
    const rows = clean([
      raw({ id: 'early', kst: '2027-01-01 12:00:00', phone: '01011110002' }),
      raw({ id: 'inside', kst: '2027-01-10 12:00:00', phone: '01011110002' }),
      raw({ id: 'after', kst: '2027-01-20 12:00:00', phone: '01011110005' }),
    ])
    expect(rows.early).toMatchObject({ is_unique_applicant: false, is_launch_target: true })
    expect(rows.inside).toMatchObject({ is_unique_applicant: true, is_launch_target: false })
    expect(rows.after).toMatchObject({
      is_valid_response: true,
      is_in_period: false,
      is_unique_applicant: false,
      is_launch_target: true,
    })
  })

  it('같은 시각이면 제출 ID 순서로 첫 신청을 정한다', () => {
    const rows = clean([
      raw({ id: 'bbb', kst: '2027-01-05 10:00:00' }),
      raw({ id: 'aaa', kst: '2027-01-05 10:00:00' }),
    ])
    expect(rows.aaa.is_unique_applicant).toBe(true)
    expect(rows.bbb.is_unique_applicant).toBe(false)
  })

  it('테스트 번호·테스트 유입·테스트 제출 ID는 유효 응답에서 뺀다', () => {
    const rows = clean(
      [
        raw({ id: 't1', kst: '2027-01-05 10:00:00', phone: '01099990000' }),
        raw({ id: 't2', kst: '2027-01-05 11:00:00', phone: '01011110007', source: 'poc_test' }),
        raw({ id: 't3', kst: '2027-01-05 12:00:00', phone: '01011110008' }),
      ],
      [['test_submission_ids', 't3', '']],
    )
    for (const id of ['t1', 't2', 't3']) {
      expect(rows[id]).toMatchObject({
        is_test: true,
        is_valid_response: false,
        is_unique_applicant: false,
      })
      expect(rows[id].invalid_reason).toContain('test')
    }
  })

  it('필수값·형식·동의·만 14세 확인이 빠지면 무효이고 이유를 남긴다', () => {
    const rows = clean([
      raw({ id: 'p', kst: '2027-01-05 10:00:00', rawPhone: '101234' }),
      raw({ id: 'c', kst: '2027-01-05 10:00:00', phone: '01011110009', consent: false }),
      raw({ id: 'g', kst: '2027-01-05 10:00:00', phone: '01011110010', age14: false }),
      raw({ id: 'o', kst: '2027-01-05 10:00:00', phone: '01011110011', university: '기타' }),
      raw({ id: 's', kst: '2027-01-05 10:00:00', phone: '01011110012', status: '휴학' }),
    ])
    expect(rows.p.invalid_reason).toBe('invalid_phone')
    expect(rows.p.is_phone_valid).toBe(false)
    expect(rows.c.invalid_reason).toBe('no_privacy_consent')
    expect(rows.g.invalid_reason).toBe('no_age_14_confirmation')
    expect(rows.o.invalid_reason).toBe('missing_other_university')
    expect(rows.s.invalid_reason).toBe('invalid_academic_status')
  })

  it('전화번호는 선행 0이 있는 010 형식으로 바꾼다', () => {
    const rows = clean([
      raw({ id: 'country', kst: '2027-01-05 10:00:00', phone: '01012340000' }),
      raw({ id: 'truncated', kst: '2027-01-05 10:01:00', rawPhone: '1012340000' }),
      raw({ id: 'short', kst: '2027-01-05 10:02:00', rawPhone: '101234000' }),
      raw({ id: 'long', kst: '2027-01-05 10:03:00', rawPhone: '10123400000' }),
    ])
    expect(rows.country.normalized_phone).toBe('01012340000')
    expect(rows.truncated).toMatchObject({
      normalized_phone: '01012340000',
      is_phone_valid: true,
      is_unique_applicant: false,
      is_unique_university_interest: false,
    })
    expect(rows.short.is_phone_valid).toBe(false)
    expect(rows.long.is_phone_valid).toBe(false)
  })

  it('기타 대학은 별칭에 있을 때만 바꾸고, 없으면 수동 확인으로 남긴다', () => {
    const rows = clean([
      raw({ id: 'alias', kst: '2027-01-05 10:00:00', university: '기타', other: ' 경희 대 ' }),
      raw({
        id: 'vague',
        kst: '2027-01-05 10:00:00',
        university: '기타',
        other: '외대',
        phone: '01011110013',
      }),
    ])
    expect(rows.alias).toMatchObject({ normalized_university: '경희대학교', needs_review: false })
    expect(rows.vague).toMatchObject({ normalized_university: '기타(외대)', needs_review: true })
  })

  it('연고 지역은 선택 항목이라 비어 있어도 유효하고, 적은 값은 그대로 옮긴다', () => {
    const rows = clean([
      raw({ id: 'none', kst: '2027-01-05 10:00:00' }),
      raw({ id: 'typed', kst: '2027-01-05 10:00:00', region: '전남 순천시', phone: '01011110014' }),
    ])
    expect(rows.none).toMatchObject({ is_valid_response: true, home_region: '' })
    expect(rows.typed).toMatchObject({ is_valid_response: true, home_region: '전남 순천시' })
  })

  it('UTM이 비어 있으면 unknown이다', () => {
    const rows = clean([raw({ id: 'a', kst: '2027-01-05 10:00:00', source: '' })])
    expect(rows.a).toMatchObject({ first_utm_source: 'unknown', first_utm_content: 'unknown' })
  })

  it('필요한 열이 없으면 알려 준다', () => {
    const result = plain(gs.cleanSignups([HEADER.slice(0, 10)], config()))
    expect(result.missingColumns).toContain('age14Confirmed')
  })
})

describe('안전한 텍스트 저장 (T08 기타 대학 수식)', () => {
  it('수식 모양 입력은 앞에 따옴표를 붙여 실행되지 않게 한다', () => {
    expect(gs.toSafeCell('=1+1')).toBe("'=1+1")
    expect(gs.toSafeCell('+82')).toBe("'+82")
    expect(gs.toSafeCell('@a')).toBe("'@a")
    expect(gs.toSafeCell('-1')).toBe("'-1")
    expect(gs.toSafeCell('01012345678')).toBe('01012345678')
    expect(gs.toSafeCell(true)).toBe(true)
  })
})

describe('레코드별 삭제 기한 (T10.a)', () => {
  it('수집 후 6개월이고, 다른 날 재신청해도 이전 레코드 기한은 그대로다', () => {
    const rows = clean([
      raw({ id: 'first', kst: '2027-01-05 10:00:00' }),
      raw({ id: 'again', kst: '2027-02-01 09:00:00' }),
    ])
    expect(rows.first.delete_due_kst).toBe('2027-07-05 10:00:00')
    expect(rows.again.delete_due_kst).toBe('2027-08-01 09:00:00')
  })

  it('말일 신청은 6개월 뒤 달의 말일로 맞춘다', () => {
    const rows = clean([raw({ id: 'a', kst: '2026-08-31 10:00:00' })])
    expect(rows.a.delete_due_kst).toBe('2027-02-28 10:00:00')
  })

  it('출시 안내 후 30일이나 사업 포기 시각이 먼저 오면 그때다', () => {
    const notice = clean(
      [raw({ id: 'a', kst: '2027-01-05 10:00:00' })],
      [['launch_notice_at', '2027-02-01 12:00', '']],
    )
    expect(notice.a.delete_due_kst).toBe('2027-03-03 12:00:00')
    const abandon = clean(
      [raw({ id: 'a', kst: '2027-01-05 10:00:00' })],
      [
        ['launch_notice_at', '2027-02-01 12:00', ''],
        ['abandon_at', '2027-01-20 09:00', ''],
      ],
    )
    expect(abandon.a.delete_due_kst).toBe('2027-01-20 09:00:00')
  })
})

describe('설정', () => {
  it('시각 형식이 틀리거나 종료가 시작보다 앞이면 오류를 남긴다', () => {
    const wrong = plain(
      gs.parseConfig([
        ['항목', '값'],
        ['experiment_start', '2027/01/04', ''],
      ]),
    )
    expect(wrong.errors.length).toBe(1)
    const reversed = plain(
      gs.parseConfig([
        ['항목', '값'],
        ['experiment_start', '2027-01-18 00:00', ''],
        ['experiment_end', '2027-01-04 00:00', ''],
      ]),
    )
    expect(reversed.errors.length).toBe(1)
  })

  it('기간이 없으면 모든 신청이 기간 밖이다', () => {
    const result = plain(
      gs.cleanSignups(
        [HEADER, raw({ id: 'a', kst: '2027-01-05 10:00:00' })],
        gs.parseConfig([['항목', '값']]),
      ),
    )
    const inPeriod = (gs.VALID_SIGNUP_HEADERS as string[]).indexOf('is_in_period')
    expect(result.rows[0][inPeriod]).toBe(false)
  })
})
