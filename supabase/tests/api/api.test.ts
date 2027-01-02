// 서버 기능을 실제 요청으로 확인한다. 로컬 서버와 seed.sql의 가상 데이터를 쓴다.
// 사례는 docs/app/MVP/9. TEST_PLAN.md의 "데이터 접근과 보관"과 "로그인·가입·복귀"에서 뽑았다.
import { assert, assertEquals } from '@std/assert'

import type {
  Member,
  Notice,
  NoticeResult,
  RegionGroup,
  School,
} from '../../../app/src/shared/api/types.ts'
import { asServer, listTables, requestApi, seed, withStudent } from './localServer.ts'

const yeosu = { code: '1213000000', label: '전남광주 여수시', sidoCode: '1200000000' }
const sejong = { code: '3611000000', label: '세종', sidoCode: '3611000000' }
const signup = { schoolId: seed.gaonSchool.id, regionCodes: [yeosu.code] }

Deno.test('로그인하지 않은 요청은 모두 거절한다', async () => {
  const requests = [
    ['GET', '/schools'],
    ['GET', '/regions'],
    ['GET', '/notices'],
    ['GET', `/notices/${seed.hallNoticeId}`],
    ['GET', '/member'],
    ['PUT', '/member'],
    ['DELETE', '/member'],
    ['PUT', '/device'],
    ['DELETE', '/device'],
    ['POST', '/inquiries'],
  ] as const
  for (const [method, path] of requests) {
    for (const token of [undefined, 'not-a-token']) {
      const { status, error } = await requestApi(method, path, undefined, token)
      assertEquals([status, error?.code], [401, 'signed_out'], `${method} ${path}`)
    }
  }
})

Deno.test('가입한 학생의 로그인 정보로도 표에 직접 닿을 수 없다', async () => {
  const tables = await listTables()
  assert(tables.includes('member') && tables.includes('inquiry'))

  await withStudent(async ({ request, requestTable }) => {
    await request('PUT', '/member', signup)
    for (const table of tables) {
      assertEquals(await requestTable('GET', table), 403, `${table} 조회`)
      assertEquals(await requestTable('POST', table, {}), 403, `${table} 추가`)
    }
    assertEquals(await requestTable('PATCH', 'member?user_id=not.is.null', {}), 403)
    assertEquals(await requestTable('DELETE', 'notice?id=not.is.null'), 403)
    assertEquals(await requestTable('POST', 'rpc/get_member', { p_user_id: null }), 403)
  })
})

Deno.test('가입 전에는 null을, 가입한 뒤에는 저장한 학교와 연고지역을 준다', async () => {
  await withStudent(async ({ userId, request }) => {
    assertEquals(await request('GET', '/member'), { status: 200, data: null })

    const saved: Member = { school: seed.gaonSchool, regions: [yeosu] }
    assertEquals(await request('PUT', '/member', signup), { status: 200, data: saved })
    assertEquals(await request('GET', '/member'), { status: 200, data: saved })

    const readChangedAt = async () =>
      (await asServer('GET', `/rest/v1/member?user_id=eq.${userId}`))[0].conditions_changed_at
    const signedUpAt = await readChangedAt()
    await request('PUT', '/member', signup)
    assertEquals(await readChangedAt(), signedUpAt, '같은 값을 저장하면 변경 시각이 그대로다')

    const { data: changed } = await request<Member>('PUT', '/member', {
      schoolId: seed.nuriSchoolId,
      regionCodes: [sejong.code, sejong.code],
    })
    assertEquals(changed?.school.id, seed.nuriSchoolId)
    assertEquals(changed?.regions, [sejong])
    assert((await readChangedAt()) > signedUpAt)

    const { data: withoutRegions } = await request<Member>('PUT', '/member', {
      schoolId: seed.nuriSchoolId,
      regionCodes: [],
    })
    assertEquals(withoutRegions?.regions, [])
  })
})

Deno.test('없는 학교와 시·군·구가 아닌 지역은 저장하지 않는다', async () => {
  await withStudent(async ({ request }) => {
    const cases = [
      [{ ...signup, schoolId: crypto.randomUUID() }, 'unknown_school'],
      [{ ...signup, schoolId: '1e3' }, 'unknown_school'],
      [{ ...signup, regionCodes: ['9999999999'] }, 'unknown_region'],
      [{ ...signup, regionCodes: [yeosu.sidoCode] }, 'unknown_region'],
      [{ ...signup, regionCodes: [yeosu.code, ' '] }, 'unknown_region'],
      [{ ...signup, regionCodes: [1213000000] }, 'unknown_region'],
      [{ schoolId: signup.schoolId }, 'unknown_region'],
      [[], 'invalid_request'],
      [undefined, 'invalid_request'],
    ] as const
    for (const [body, code] of cases) {
      const { status, error } = await request('PUT', '/member', body)
      assertEquals([status, error?.code], [400, code], JSON.stringify(body))
    }
    assertEquals(await request('GET', '/member'), { status: 200, data: null })
  })
})

Deno.test('다른 학생의 가입 정보·기기·문의를 읽거나 바꿀 수 없다', async () => {
  await withStudent(async (studentB) => {
    await studentB.request('PUT', '/member', signup)
    const installationId = crypto.randomUUID()
    const device = { installationId, pushToken: crypto.randomUUID(), permissionGranted: true }
    await studentB.request('PUT', '/device', device)
    await studentB.request('POST', '/inquiries', { content: 'B의 가상 문의' })

    const readB = async () => ({
      member: await asServer('GET', `/rest/v1/member?user_id=eq.${studentB.userId}`),
      regions: await asServer('GET', `/rest/v1/member_region?user_id=eq.${studentB.userId}`),
      devices: await asServer('GET', `/rest/v1/device?user_id=eq.${studentB.userId}`),
      inquiries: await asServer('GET', `/rest/v1/inquiry?user_id=eq.${studentB.userId}`),
    })
    const before = await readB()
    assertEquals([before.devices.length, before.inquiries.length], [1, 1])

    await withStudent(async ({ request }) => {
      const other = { schoolId: seed.nuriSchoolId, regionCodes: [] }
      const userId = studentB.userId
      await request('PUT', '/member', other)

      const attempts = [
        ['GET', `/member/${userId}`, undefined, 404],
        ['DELETE', `/member/${userId}`, undefined, 404],
        ['PUT', '/member', { ...other, userId }, 400],
        ['PUT', '/device', { ...device, userId, permissionGranted: false }, 400],
        ['DELETE', '/device', { installationId }, 404],
        ['GET', '/inquiries', undefined, 404],
        ['POST', '/inquiries', { content: 'B인 척', userId }, 400],
      ] as const
      for (const [method, path, body, expected] of attempts) {
        assertEquals((await request(method, path, body)).status, expected, `${method} ${path}`)
      }

      // 주소에 다른 계정을 적어도 본인 것만 준다.
      const { data } = await request<Member>('GET', `/member?userId=${userId}`)
      assertEquals(data?.school.id, seed.nuriSchoolId)
    })

    assertEquals(await readB(), before)
  })
})

Deno.test('공고를 앱이 쓰는 모양으로 조회한다', async () => {
  await withStudent(async ({ request }) => {
    const { data: notices } = await request<Notice[]>('GET', '/notices')
    assert(notices)
    const postedDates = notices.map(({ postedDate }) => postedDate)
    assertEquals(postedDates, postedDates.toSorted().reverse())

    const notice = notices.find(({ id }) => id === seed.hallNoticeId)
    assert(notice?.applyStartDate && notice.deadlineDate)
    assert(!Number.isNaN(Date.parse(notice.lastCheckedAt)))
    const expected: Notice & { cancelledAt: string | null } = {
      id: seed.hallNoticeId,
      title: '나래학사 정기모집',
      applyStartDate: notice.applyStartDate,
      applyStartTime: null,
      deadlineDate: notice.deadlineDate,
      deadlineTime: '18:00',
      costText: '월 18만 원',
      facilities: [
        {
          id: '00000000-0000-4000-8000-000000000203',
          type: 'local_hall',
          name: '나래학사',
          schoolId: null,
          addressLabel: '서울 동대문구',
          coordinates: { latitude: 37.586, longitude: 127.06 },
          homepageUrl: 'https://dorm.example.ac.kr',
          photoUrls: [],
        },
      ],
      schools: [],
      regionStatus: 'confirmed',
      recruitRegions: [{ level: 'sido', code: '1200000000', label: '전남광주' }],
      postedDate: notice.postedDate,
      sourceUrl: 'https://narae.example.or.kr/notices/404',
      lastCheckedAt: notice.lastCheckedAt,
      cancelledAt: null,
    }
    assertEquals<unknown>(notice, expected)
    for (const date of [notice.applyStartDate, notice.deadlineDate, notice.postedDate]) {
      assert(/^\d{4}-\d{2}-\d{2}$/.test(date), date)
    }

    const found = await request<NoticeResult>('GET', `/notices/${seed.hallNoticeId}`)
    assertEquals<unknown>(found.data, { status: 'found', notice: expected })
  })
})

Deno.test('학생은 공고를 추가하거나 고칠 수 없다', async () => {
  await withStudent(async ({ request }) => {
    const path = `/notices/${seed.hallNoticeId}`
    const before = await request('GET', path)
    for (const [method, target] of [
      ['POST', '/notices'],
      ['PUT', path],
      ['PATCH', path],
      ['DELETE', path],
    ] as const) {
      assertEquals((await request(method, target, { title: '바꾼 제목' })).status, 404, method)
    }
    assertEquals(await request('GET', path), before)
  })
})

Deno.test('삭제됐거나 숨긴 공고는 목록에서 빠지고 삭제로 알린다', async () => {
  const noticeUrl = `/rest/v1/notice?id=eq.${seed.hallNoticeId}`
  const postUrl = `/rest/v1/source_post?id=eq.${seed.hallPostId}`

  await withStudent(async ({ request }) => {
    const readStatus = async () => {
      const { data: notices } = await request<Notice[]>('GET', '/notices')
      const { data } = await request<NoticeResult>('GET', `/notices/${seed.hallNoticeId}`)
      return [notices?.some(({ id }) => id === seed.hallNoticeId), data?.status]
    }

    try {
      await asServer('PATCH', noticeUrl, { deleted_at: new Date().toISOString() })
      assertEquals(await readStatus(), [false, 'deleted'])
      await asServer('PATCH', noticeUrl, { deleted_at: null })
      await asServer('PATCH', postUrl, { blocked_at: new Date().toISOString() })
      assertEquals(await readStatus(), [false, 'deleted'])
    } finally {
      await asServer('PATCH', noticeUrl, { deleted_at: null })
      await asServer('PATCH', postUrl, { blocked_at: null })
    }
    assertEquals(await readStatus(), [true, 'found'])

    const unknown = await request('GET', `/notices/${crypto.randomUUID()}`)
    assertEquals(unknown.data, { status: 'deleted' })
    for (const id of ['1e3', '0x10', '%20']) {
      assertEquals((await request('GET', `/notices/${id}`)).status, 400, id)
    }
  })
})

Deno.test('학교와 지역 목록을 앱이 쓰는 모양으로 준다', async () => {
  await withStudent(async ({ request }) => {
    const { data: schools } = await request<School[]>('GET', '/schools')
    assertEquals(
      schools?.find(({ id }) => id === seed.gaonSchool.id),
      seed.gaonSchool,
    )
    assertEquals(schools?.find(({ name }) => name === '다온대학교')?.coordinates, null)

    const { data: groups } = await request<RegionGroup[]>('GET', '/regions')
    assert(groups)
    const jeonnam = groups.find(({ code }) => code === yeosu.sidoCode)
    assertEquals(jeonnam?.name, '전남광주통합특별시')
    assertEquals(
      jeonnam?.regions.find(({ code }) => code === yeosu.code),
      yeosu,
    )
    // 시·군·구가 없는 세종시도 한 번 더 눌러 고를 수 있다.
    assertEquals(
      groups.find(({ code }) => code === sejong.code),
      { code: sejong.code, name: '세종특별자치시', regions: [sejong] },
    )
  })
})

Deno.test('기기를 등록하고 로그아웃하면 그 기기만 연결이 끊긴다', async () => {
  await withStudent(async ({ userId, request }) => {
    const phone = {
      installationId: crypto.randomUUID(),
      pushToken: crypto.randomUUID(),
      permissionGranted: true,
    }
    const tablet = { ...phone, installationId: crypto.randomUUID(), pushToken: null }
    const beforeSignup = await request('PUT', '/device', phone)
    assertEquals([beforeSignup.status, beforeSignup.error?.code], [403, 'signup_required'])

    await request('PUT', '/member', signup)
    assertEquals((await request('PUT', '/device', phone)).status, 200)
    assertEquals((await request('PUT', '/device', tablet)).status, 200)

    const { installationId } = phone
    assertEquals((await request('DELETE', '/device', { installationId })).status, 200)
    const readDevice = async (id: string) =>
      (await asServer('GET', `/rest/v1/device?user_id=eq.${userId}&installation_id=eq.${id}`))[0]
    const loggedOut = await readDevice(installationId)
    assertEquals(loggedOut.push_token, null)
    assert(loggedOut.disconnected_at)
    assertEquals((await readDevice(tablet.installationId)).disconnected_at, null)

    await request('PUT', '/device', phone)
    const loggedInAgain = await readDevice(installationId)
    assertEquals([loggedInAgain.push_token, loggedInAgain.disconnected_at], [phone.pushToken, null])

    // 같은 휴대폰에서 로그아웃 없이 계정을 바꾸면 이전 계정으로는 알림이 가지 않는다.
    await withStudent(async (next) => {
      await next.request('PUT', '/member', signup)
      assertEquals((await next.request('PUT', '/device', phone)).status, 200)
      assertEquals((await readDevice(installationId)).push_token, null)
    })
  })
})

Deno.test('문의는 1자 이상 1,000자 이하만 받아 관리자 메일 예약 상태로 저장한다', async () => {
  await withStudent(async ({ userId, request }) => {
    const content = '가'.repeat(1000)
    assertEquals((await request('POST', '/inquiries', { content })).status, 403)
    await request('PUT', '/member', signup)

    for (const invalid of ['', ' \n\t', '　', `${content}가`, null]) {
      const { status, error } = await request('POST', '/inquiries', { content: invalid })
      assertEquals([status, error?.code], [400, 'invalid_inquiry'])
    }
    assertEquals(
      (await request('POST', '/inquiries', { content: '저장할 수 없는 \0' })).status,
      400,
    )
    assertEquals((await request('POST', '/inquiries', { content })).status, 200)

    const inquiries = await asServer('GET', `/rest/v1/inquiry?user_id=eq.${userId}`)
    assertEquals(inquiries.length, 1)
    assertEquals([inquiries[0].content, inquiries[0].email_status], [content, 'scheduled'])
  })
})

Deno.test('로그인 계정에는 이메일만 남는다', async () => {
  await withStudent(async ({ userId, email }) => {
    const account = JSON.stringify(await asServer('GET', `/auth/v1/admin/users/${userId}`))
    assert(account.includes(email))
    assert(!account.includes('가상 이름') && !account.includes('photo.png'))
  })
})

Deno.test('탈퇴하면 계정과 모든 기록이 지워지고 남은 로그인 정보로 되살릴 수 없다', async () => {
  await withStudent(async ({ userId, request }) => {
    await request('PUT', '/member', signup)
    await request('PUT', '/device', {
      installationId: crypto.randomUUID(),
      pushToken: null,
      permissionGranted: false,
    })
    await request('POST', '/inquiries', { content: '가상 문의' })

    assertEquals(await request('DELETE', '/member'), { status: 200, data: null })
    for (const table of ['member', 'member_region', 'device', 'inquiry']) {
      const rows = await asServer('GET', `/rest/v1/${table}?user_id=eq.${userId}`)
      assertEquals(rows, [], table)
    }

    const again = await request('PUT', '/member', signup)
    assertEquals([again.status, again.error?.code], [401, 'account_not_found'])
    const twice = await request('DELETE', '/member')
    assertEquals([twice.status, twice.error?.code], [401, 'account_not_found'])
  })
})
