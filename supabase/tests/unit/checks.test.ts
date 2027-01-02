// 사례는 docs/app/MVP/9. TEST_PLAN.md의 "원문 분석과 확인"에서 뽑았다.
import { assertEquals } from '@std/assert'

import {
  findReviewReasons,
  hasMatchingWeekdays,
  mentionsDate,
} from '../../functions/crawl/checks.ts'
import { parsePost, type Recruitment, toPostValues } from '../../functions/crawl/requests.ts'

const facilityId = '00000000-0000-4000-8000-000000000201'

/** 검사를 모두 통과하는 글에서 일부만 바꿔 걸린 이유를 찾는다. */
function review(changes: Partial<Recruitment>) {
  const { recruitment } = parsePost({
    externalPostId: '1',
    url: 'https://dorm.example.ac.kr/1',
    recruitment: {
      type: 'regular',
      title: '정기모집',
      applyStart: { date: '2027-01-04', evidence: '접수: 2027. 1. 4.(월) ~ 1. 7.(목) 17:00' },
      deadline: {
        date: '2027-01-07',
        time: '17:00',
        evidence: '접수: 2027. 1. 4.(월) ~ 1. 7.(목) 17:00',
      },
      facilityIds: [facilityId],
      uncertainFields: [],
      attachment: 'none',
      ...changes,
    },
  })
  return findReviewReasons(recruitment!, toPostValues(recruitment!))
}

Deno.test('근거와 날짜 순서, 요일이 맞으면 바로 게시한다', () => {
  assertEquals(review({}), [])
})

Deno.test('걸린 이유마다 운영자 확인으로 보낸다', () => {
  const evidence = '마감: 2027년 1월 7일(목)'
  const start = { date: '2027-01-08', time: null, evidence: '시작: 2027년 1월 8일(금)' }
  assertEquals(review({ uncertainFields: ['deadline'] }), ['uncertain'])
  assertEquals(review({ attachment: 'unreadable' }), ['attachment_unreadable'])
  assertEquals(review({ deadline: { date: '2027-01-07', time: null, evidence: null } }), [
    'missing_evidence',
  ])
  assertEquals(review({ deadline: { date: '2027-01-07', time: null, evidence: '  ' } }), [
    'missing_evidence',
  ])
  assertEquals(review({ deadline: { date: '2027-01-09', time: null, evidence } }), [
    'missing_evidence',
  ])
  assertEquals(review({ cost: { text: '월 20만 원', evidence: null } }), ['missing_evidence'])
  assertEquals(review({ cancellation: { evidence: null } }), ['missing_evidence'])
  assertEquals(
    review({ applyStart: start, deadline: { date: '2027-01-07', time: null, evidence } }),
    ['date_order'],
  )
  assertEquals(
    review({ deadline: { date: '2027-01-07', time: null, evidence: '2027년 1월 7일(수)까지' } }),
    ['weekday_mismatch'],
  )
})

Deno.test('같은 날 접수하고 마감하면 시각으로 순서를 본다', () => {
  const evidence = '2027년 1월 7일(목)'
  const day = (time: string | null) => ({ date: '2027-01-07', time, evidence })
  assertEquals(review({ applyStart: day('09:00'), deadline: day('18:00') }), [])
  assertEquals(review({ applyStart: day('18:00'), deadline: day('09:00') }), ['date_order'])
  assertEquals(review({ applyStart: day('18:00'), deadline: day(null) }), [])
})

Deno.test('여러 방식으로 적힌 날짜의 요일을 실제 요일과 비교한다', () => {
  // 2027년 1월 7일은 목요일이다.
  const matching = [
    '2027년 1월 7일(목)',
    '2027. 1. 7.(목) 17:00까지',
    "'27. 1. 7.(목)",
    '2027-01-07(목)',
    '2027년 1월 7일 목요일',
    '1/7(목) 18시',
    '2027.1.4.(월) 09:00 ~ 1.7.(목) 17:00',
    '1월 4일(월)~7일(목)',
    '2026. 12. 31.(목) ~ 2027. 1. 7.(목)',
    '마감 2027년 1월 7일, 정원 30명(남 15명)',
    '요일이 없는 2027-01-07',
  ]
  const wrong = [
    '2027년 1월 7일(수)',
    '2027. 1. 7.(금)',
    '1/7(수)',
    '1월 4일(월)~7일(수)',
    '2027-01-07 수요일',
  ]
  for (const text of matching) assertEquals(hasMatchingWeekdays(text, '2027-01-07'), true, text)
  for (const text of wrong) assertEquals(hasMatchingWeekdays(text, '2027-01-07'), false, text)
})

Deno.test('채운 날짜가 근거 문장에 있는지 본다', () => {
  assertEquals(mentionsDate('2027. 01. 07.까지', '2027-01-07'), true)
  assertEquals(mentionsDate('1월 4일(월)~7일(목)', '2027-01-07'), true)
  assertEquals(mentionsDate('2027. 1. 17.까지', '2027-01-07'), false)
  assertEquals(mentionsDate('2027. 2. 7.까지', '2027-01-07'), false)
})
