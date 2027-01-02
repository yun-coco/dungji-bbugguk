// 발송 워커를 로컬 서버와 가짜 발송기로 확인한다. 데이터는 시험마다 만들고 지운다.
// 예약과 겹침 규칙은 supabase/tests/database/notifications.test.sql에서 확인한다.
import { assertEquals } from '@std/assert'
import { pino } from 'pino'

import {
  apiUrl,
  asServer,
  secretKey,
  type Student,
  withStudent,
} from '../../supabase/tests/api/localServer.ts'
import { createDatabase } from '../src/database.ts'
import { runOnce } from '../src/runOnce.ts'
import type { Email, PushMessage, PushResult } from '../src/senders.ts'

const logger = pino({ level: 'silent' })
const callDatabase = createDatabase(apiUrl, secretKey)
/** seed.sql에서 공고가 없는 학교. 다른 공고의 마감 알림이 섞이지 않는다. */
const schoolId = '00000000-0000-4000-8000-000000000103'
const noticeId = crypto.randomUUID()

/** 한국 날짜. 오늘에서 며칠 떨어졌는지 넣는다. */
function koreanDate(offset: number) {
  const time = new Date(Date.now() + offset * 24 * 60 * 60 * 1000)
  return time.toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' })
}

/** 보낸 것을 모으는 가짜 발송기로 워커를 한 번 돌린다. */
async function run(
  answer: (message: PushMessage) => PushResult = () => ({ status: 'sent' }),
  sendEmail: (email: Email) => void = () => {},
) {
  const pushes: PushMessage[] = []
  const emails: Email[] = []
  await runOnce({
    callDatabase,
    logger,
    sendPush: (messages) => {
      pushes.push(...messages)
      // answer가 던진 오류는 응답을 받지 못한 것과 같다.
      return new Promise((resolve) => resolve(messages.map(answer)))
    },
    sendEmail: (email) => {
      emails.push(email)
      return new Promise((resolve) => resolve(sendEmail(email)))
    },
  })
  return { pushes, emails, tokens: pushes.map(({ to }) => to).sort() }
}

/** 켜 둔 로컬 서버에 쌓인 장애와 수집 기록을 비운다. */
async function clearRuns() {
  await asServer('DELETE', '/rest/v1/incident?id=not.is.null')
  await asServer('DELETE', '/rest/v1/crawl_attempt?id=not.is.null')
  await asServer('DELETE', '/rest/v1/daily_run?run_date=not.is.null')
}

/** 기기 두 대를 쓰는 학생에게 보낼 신규 공고를 만들고 최종 점검까지 마친다. */
async function withNews(check: (student: Student) => Promise<void>) {
  await clearRuns()
  await withStudent(async (student) => {
    await student.request('PUT', '/member', { schoolId, regionCodes: [] })
    for (const name of ['phone', 'tablet']) {
      const device = { installationId: name, pushToken: name, permissionGranted: true }
      assertEquals((await student.request('PUT', '/device', device)).status, 200)
    }
    try {
      await asServer('POST', '/rest/v1/notice', {
        id: noticeId,
        type: 'regular',
        title: '워커 시험 공고',
        deadline_date: koreanDate(20),
        region_status: 'not_applicable',
      })
      const [post] = await asServer('POST', '/rest/v1/source_post', {
        board_id: '00000000-0000-4000-8000-000000000301',
        external_post_id: noticeId,
        notice_id: noticeId,
        url: 'https://gaon.example.ac.kr/notices/sender',
      })
      const link = { notice_id: noticeId, school_id: schoolId, source_post_id: post.id }
      await asServer('POST', '/rest/v1/notice_school', link)
      await asServer('POST', '/rest/v1/notice_event', { notice_id: noticeId, type: 'new' })
      await asServer('POST', '/rest/v1/daily_run', {
        run_date: koreanDate(0),
        final_checked_at: new Date().toISOString(),
      })
      await check(student)
    } finally {
      await asServer('PATCH', `/rest/v1/source_post?notice_id=eq.${noticeId}`, { notice_id: null })
      await asServer('DELETE', `/rest/v1/notice?id=eq.${noticeId}`)
      await asServer('DELETE', `/rest/v1/source_post?external_post_id=eq.${noticeId}`)
      await clearRuns()
    }
  })
}

/** 마지막 시도에서 1분이 넘게 지난 것처럼 만든다. DB의 시계와 조금 달라도 되게 넉넉히 옮긴다. */
async function waitMinute() {
  await asServer('PATCH', '/rest/v1/notification_delivery?attempt_count=eq.1', {
    last_attempt_at: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
  })
}

/** 태블릿에 남은 발송 결과 */
async function readTablet() {
  const query = 'select=status,attempt_count,error_message,device!inner()'
  const [delivery] = await asServer(
    'GET',
    `/rest/v1/notification_delivery?${query}&device.push_token=eq.tablet`,
  )
  return delivery
}

Deno.test('한 기기만 실패하면 그 기기에만 한 번 더 보낸다', async () => {
  await withNews(async () => {
    const reject = ({ to }: PushMessage): PushResult =>
      to === 'tablet' ? { status: 'failed', errorMessage: '가상 오류' } : { status: 'sent' }

    const first = await run(reject)
    assertEquals(first.tokens, ['phone', 'tablet'])
    assertEquals(first.pushes[0]!.data, { noticeId })
    assertEquals((await run(reject)).tokens, [], '1분이 지나기 전에는 다시 보내지 않는다')

    await waitMinute()
    assertEquals((await run(reject)).tokens, ['tablet'])
    assertEquals(await readTablet(), {
      status: 'failed',
      attempt_count: 2,
      error_message: '가상 오류',
    })
    await waitMinute()
    assertEquals((await run()).tokens, [], '세 번째로 보내지 않는다')
  })
})

Deno.test('응답을 받지 못하면 원인을 남기고 한 번 더 보낸다', async () => {
  await withNews(async () => {
    await run(() => {
      throw new Error('시간 초과')
    })
    assertEquals(await readTablet(), {
      status: 'unknown',
      attempt_count: 1,
      error_message: '시간 초과',
    })
    await waitMinute()
    assertEquals((await run()).tokens, ['phone', 'tablet'])
    assertEquals(await readTablet(), { status: 'sent', attempt_count: 2, error_message: null })
  })
})

Deno.test('보내는 동안 학생이 탈퇴하면 기록을 다시 만들지 않는다', async () => {
  await withNews(async (student) => {
    const deliveries = await callDatabase('prepare_notifications').then(() =>
      callDatabase<{ notificationId: string; deviceId: string; attempt: number }[]>(
        'claim_deliveries',
        { p_limit: 100 },
      ),
    )
    assertEquals(deliveries.length, 2)
    assertEquals((await student.request('DELETE', '/member')).status, 200)
    await callDatabase('record_deliveries', {
      p_results: deliveries.map((delivery) => ({ ...delivery, status: 'sent' })),
    })
    const ids = deliveries.map(({ notificationId }) => notificationId).join()
    assertEquals(
      await asServer('GET', `/rest/v1/notification_delivery?notification_id=in.(${ids})`),
      [],
    )
  })
})

Deno.test('장애 메일을 보낸 뒤 복구 메일을 보내고, 실패한 문의 메일은 실패로 남긴다', async () => {
  await clearRuns()
  await withStudent(async (student) => {
    await student.request('PUT', '/member', { schoolId, regionCodes: [] })
    await student.request('POST', '/inquiries', { content: '가상 문의' })
    const [incident] = await asServer('POST', '/rest/v1/incident', {
      board_id: '00000000-0000-4000-8000-000000000301',
      cause: '로그인 만료',
      retry_count: 0,
      closed_at: '2027-01-02T00:10:00Z',
    })
    for (const kind of ['failure', 'recovery']) {
      await asServer('POST', '/rest/v1/admin_email', { incident_id: incident.id, kind })
    }

    const failInquiry = ({ subject }: Email) => {
      if (subject.includes('문의')) throw new Error('하루 한도 초과')
    }
    const first = await run(undefined, failInquiry)
    assertEquals(
      first.emails.map(({ subject }) => subject),
      ['[둥지뻐꾹] 수집 장애: 가온대학교 공지사항', '[둥지뻐꾹] 새 제안·문의'],
    )
    assertEquals(
      first.emails[0]!.text,
      '게시판: 가온대학교 공지사항\n마지막 성공 시각: 없음\n오류 원인: 로그인 만료\n재시도 횟수: 0회',
    )
    const [inquiry] = await asServer('GET', `/rest/v1/inquiry?user_id=eq.${student.userId}`)
    assertEquals(inquiry.email_status, 'failed')

    const second = await run()
    assertEquals(
      second.emails.map(({ text }) => text),
      ['게시판: 가온대학교 공지사항\n수집 성공 시각: 2027. 1. 2. 오전 9:10:00'],
    )
    assertEquals((await run()).emails, [])
  })
  await clearRuns()
})
