import { assertEquals } from '@std/assert'

import { type Delivery, toPushText } from '../src/pushText.ts'

const delivery: Delivery = {
  notificationId: '',
  deviceId: '',
  attempt: 1,
  pushToken: '',
  kind: 'deadline',
  deadlineStage: 'd3',
  includesApplyStart: false,
  noticeId: '',
  noticeTitle: '정기모집',
  deadlineDate: '2026-12-18',
  deadlineTime: '18:00',
  previousDeadlineDate: '2026-12-20',
  previousDeadlineTime: null,
}

Deno.test('단축 알림에는 바뀌기 전과 후의 마감일이 모두 있다', () => {
  assertEquals(toPushText({ ...delivery, kind: 'shortened', deadlineStage: null }), {
    title: '마감이 앞당겨졌어요',
    body: '정기모집 · 12월 20일 → 12월 18일 18:00',
  })
})

Deno.test('접수 시작과 겹친 마감 알림은 두 소식을 한 건에 담는다', () => {
  assertEquals(toPushText({ ...delivery, includesApplyStart: true }), {
    title: '오늘 접수 시작, 마감 3일 전이에요',
    body: '정기모집 · 12월 18일 18:00 마감',
  })
})
