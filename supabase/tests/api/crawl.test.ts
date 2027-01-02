// 수집 전용 서버 기능을 실제 요청으로 확인한다. 게시판과 공고는 시험마다 만들고 지운다.
import { assert, assertEquals } from '@std/assert'

import type { NoticeResult } from '../../../app/src/shared/api/types.ts'
import {
  asServer,
  crawlUrl,
  listTables,
  requestApi,
  requestCrawl,
  requestTable,
  secretKey,
  seed,
  withStudent,
} from './localServer.ts'

const facilityId = '00000000-0000-4000-8000-000000000203'
const evidence = '접수: 2027. 1. 4.(월) ~ 1. 7.(목)'
const recruitment = {
  type: 'regular',
  title: '가상 모집',
  applyStart: { date: '2027-01-04', evidence },
  deadline: { date: '2027-01-07', evidence },
  facilityIds: [facilityId],
  regions: { codes: ['1200000000'], evidence: '전남에 사는 학생' },
  uncertainFields: [],
  attachment: 'none',
}

/** 가상 게시판을 만들어 읽기 시작하고, 시험이 끝나면 오늘 수집 기록과 함께 지운다. */
async function withBoard(run: (boardPath: string, listUrl: string) => Promise<void>) {
  const host = `https://${crypto.randomUUID()}.example.or.kr`
  const [board] = await asServer('POST', '/rest/v1/board', {
    source_type: 'official_board',
    operator_name: '가상 기관',
    name: '공지',
    list_url: `${host}/notices`,
  })
  await asServer('POST', '/rest/v1/board_facility', { board_id: board.id, facility_id: facilityId })
  try {
    await requestCrawl('POST', '/run')
    assertEquals((await requestCrawl('POST', `/boards/${board.id}/start`)).status, 200)
    await run(`/boards/${board.id}`, host)
  } finally {
    const posts = await asServer(
      'DELETE',
      `/rest/v1/source_post?board_id=eq.${board.id}&notice_id=is.null`,
    ).then(() => asServer('GET', `/rest/v1/source_post?board_id=eq.${board.id}`))
    for (const { notice_id } of posts) {
      await asServer('DELETE', `/rest/v1/notice_region?notice_id=eq.${notice_id}`)
      await asServer('DELETE', `/rest/v1/notice_event?notice_id=eq.${notice_id}`)
      await asServer('DELETE', `/rest/v1/source_post?notice_id=eq.${notice_id}`)
      await asServer('DELETE', `/rest/v1/notice?id=eq.${notice_id}`)
    }
    await asServer('DELETE', '/rest/v1/crawl_attempt?id=not.is.null')
    await asServer('DELETE', '/rest/v1/daily_run?run_date=not.is.null')
    await asServer('DELETE', `/rest/v1/board_facility?board_id=eq.${board.id}`)
    await asServer('DELETE', `/rest/v1/board?id=eq.${board.id}`)
  }
}

Deno.test('수집 토큰이 없거나 다르면 거절한다', async () => {
  await withStudent(async ({ accessToken }) => {
    for (const token of [null, 'not-a-token', secretKey, accessToken]) {
      for (const [method, path] of [
        ['POST', '/run'],
        ['GET', '/regions'],
      ] as const) {
        const { status, error } = await requestCrawl(method, path, undefined, token)
        assertEquals([status, error?.code], [401, 'crawl_denied'])
      }
    }
  })
})

Deno.test('수집 토큰으로는 회원 정보에 닿을 수 없다', async () => {
  const token = Deno.env.get('CRAWL_TOKEN')!
  for (const path of ['/member', '/notices', '/schools']) {
    assertEquals((await requestApi('GET', path, undefined, token)).status, 401, path)
  }
  for (const table of await listTables()) {
    assert((await requestTable(token, 'GET', table)) >= 400, `${table} 조회`)
    assert((await requestTable(token, 'POST', table, {})) >= 400, `${table} 추가`)
  }
  for (const path of ['/member', '/members', '/device', '/inquiries', '/boards', '/run/extra']) {
    assertEquals((await requestCrawl('GET', path)).status, 404, path)
  }
})

Deno.test('검사를 통과한 글은 학생에게 보이고, 걸린 글은 보이지 않는다', async () => {
  await withBoard(async (boardPath, host) => {
    const post = { externalPostId: '1', url: `${host}/1`, recruitment }
    assertEquals((await requestCrawl('POST', `${boardPath}/posts`, post)).data, {
      result: 'published',
    })
    assertEquals((await requestCrawl('POST', `${boardPath}/posts`, post)).data, {
      result: 'unchanged',
    })

    const wrongWeekday = { date: '2027-01-08', evidence: '마감: 2027. 1. 8.(목)' }
    assertEquals(
      (
        await requestCrawl('POST', `${boardPath}/posts`, {
          ...post,
          recruitment: { ...recruitment, deadline: wrongWeekday },
        })
      ).data,
      { result: 'needs_review', reasons: ['weekday_mismatch'] },
    )

    const [{ notice_id: noticeId }] = await asServer('GET', `/rest/v1/source_post?url=eq.${host}/1`)
    await withStudent(async ({ request }) => {
      await request('PUT', '/member', { schoolId: seed.gaonSchool.id, regionCodes: ['1213000000'] })
      const { data } = await request<NoticeResult>('GET', `/notices/${noticeId}`)
      assert(data?.status === 'found')
      assertEquals(data.notice.deadlineDate, '2027-01-07')
    })
    assertEquals(
      (await requestCrawl('POST', `${boardPath}/finish`, { status: 'success' })).status,
      200,
    )
  })
})

Deno.test('모양이 틀린 글은 저장하지 않고 어느 항목인지 알린다', async () => {
  await withBoard(async (boardPath, host) => {
    const wrong: [string, unknown][] = [
      ['url', { url: 'javascript:alert(1)' }],
      ['externalPostId', { externalPostId: ' ' }],
      ['externalPostId', { externalPostId: 1e3 }],
      ['memberId', { memberId: 'x' }],
      ...[
        ['deadline.date', { deadline: { date: '2027-02-30', evidence } }],
        ['deadline.date', { deadline: { date: '0x10', evidence } }],
        ['deadline.time', { deadline: { date: '2027-01-07', time: '24:00', evidence } }],
        ['title', { title: '   ' }],
        ['type', { type: 'unknown' }],
        ['facilityIds', { facilityIds: [] }],
        ['regions.codes', { regions: { codes: ['1e3'], evidence } }],
        ['uncertainFields', { uncertainFields: undefined }],
      ].map(([field, change]): [string, unknown] => [
        field as string,
        { recruitment: { ...recruitment, ...(change as object) } },
      ]),
    ]
    for (const [field, change] of wrong) {
      const post = { externalPostId: '1', url: `${host}/1`, recruitment, ...(change as object) }
      const { status, error } = await requestCrawl('POST', `${boardPath}/posts`, post)
      assertEquals([status, error?.code, error?.detail], [400, 'invalid_request', field])
    }

    const elsewhere = { externalPostId: '1', url: 'https://other.example.com/1', recruitment }
    const { error } = await requestCrawl('POST', `${boardPath}/posts`, elsewhere)
    assertEquals(error?.code, 'url_mismatch')
  })
  assertEquals((await requestCrawl('POST', '/rounds/1e0/finish')).status, 400)
  assertEquals((await requestCrawl('POST', '/boards/1/start')).status, 400)
})

/** 수집 워커의 요청 도구를 실행한다. */
async function runRequestTool(...args: string[]) {
  const command = new Deno.Command('../worker/request.sh', {
    args,
    env: { CRAWL_URL: crawlUrl, CRAWL_TOKEN: Deno.env.get('CRAWL_TOKEN')! },
  })
  const { code, stdout } = await command.output()
  return { code, output: new TextDecoder().decode(stdout) }
}

Deno.test('수집 워커의 요청 도구는 정해진 주소에만 요청한다', async () => {
  const { code, output } = await runRequestTool('GET', '/regions')
  assertEquals(code, 0)
  assert(JSON.parse(output).data.length > 0)

  const rejected = [
    ['GET', 'https://other.example.com'],
    ['GET', '/../../auth/v1/admin/users'],
    ['GET', '/regions?x=@other.example.com'],
    ['DELETE', '/regions'],
    ['POST', '/run', '/etc/passwd'],
  ]
  for (const args of rejected) assertEquals((await runRequestTool(...args)).code, 2, args.join(' '))
})
