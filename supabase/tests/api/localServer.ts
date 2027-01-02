import type { Coordinates } from '../../../app/src/shared/api/types.ts'

type LocalKeys = { API_URL: string; PUBLISHABLE_KEY: string; SECRET_KEY: string }

/** 켜져 있는 로컬 서버의 주소와 키를 CLI에서 읽는다. */
async function readLocalKeys(): Promise<LocalKeys> {
  const command = new Deno.Command('supabase', { args: ['status', '--output', 'json'] })
  const { success, stdout } = await command.output()
  if (!success) throw new Error('로컬 서버가 꺼져 있다. pnpm start로 켠다.')
  return JSON.parse(new TextDecoder().decode(stdout))
}

const localKeys = await readLocalKeys()
export const apiUrl = localKeys.API_URL
const publishableKey = localKeys.PUBLISHABLE_KEY
export const secretKey = localKeys.SECRET_KEY
export const crawlUrl = `${apiUrl}/functions/v1/crawl`

export type Answer<T = unknown> = {
  status: number
  data?: T
  error?: { code: string; message: string; detail?: string }
}

export type Student = {
  userId: string
  email: string
  accessToken: string
  /** 로그인 정보로 서버 기능에 요청한다. */
  request: <T>(method: string, path: string, body?: unknown) => Promise<Answer<T>>
  /** 같은 로그인 정보로 서버 기능을 거치지 않고 표에 바로 요청한다. */
  requestTable: (method: string, path: string, body?: unknown) => Promise<number>
}

/** JSON을 보내고 상태와 본문을 받는다. */
async function send(url: string, method: string, headers: HeadersInit, body?: unknown) {
  const response = await fetch(url, {
    method,
    headers: { 'content-type': 'application/json', ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const text = await response.text()
  return { status: response.status, body: text === '' ? null : JSON.parse(text) }
}

/** 로그인 정보 없이 서버 기능에 요청한다. token을 넣으면 그 값을 로그인 정보로 보낸다. */
export async function requestApi<T>(
  method: string,
  path: string,
  body?: unknown,
  token?: string,
): Promise<Answer<T>> {
  const headers: Record<string, string> = { apikey: publishableKey }
  if (token) headers.authorization = `Bearer ${token}`
  const answer = await send(`${apiUrl}/functions/v1/api${path}`, method, headers, body)
  return { status: answer.status, ...answer.body }
}

/** 수집용 서버 기능에 요청한다. token을 안 넣으면 functions/.env의 수집 토큰을 쓴다. */
export async function requestCrawl<T>(
  method: string,
  path: string,
  body?: unknown,
  token: string | null = Deno.env.get('CRAWL_TOKEN') ?? null,
): Promise<Answer<T>> {
  const headers: Record<string, string> = token === null ? {} : { authorization: `Bearer ${token}` }
  const answer = await send(`${crawlUrl}${path}`, method, headers, body)
  return { status: answer.status, ...answer.body }
}

/** 로그인 정보나 토큰으로 서버 기능을 거치지 않고 표에 바로 요청한다. */
export async function requestTable(token: string, method: string, path: string, body?: unknown) {
  const headers = { apikey: publishableKey, authorization: `Bearer ${token}` }
  return (await send(`${apiUrl}/rest/v1/${path}`, method, headers, body)).status
}

/** 서버 키로 인증 서비스나 표를 직접 다룬다. 준비와 확인에만 쓴다. */
// deno-lint-ignore no-explicit-any
export async function asServer(method: string, path: string, body?: unknown): Promise<any> {
  const headers = { apikey: secretKey, prefer: 'return=representation' }
  const answer = await send(`${apiUrl}${path}`, method, headers, body)
  if (answer.status >= 400) throw new Error(`${method} ${path}: ${JSON.stringify(answer.body)}`)
  return answer.body
}

/** DB에 있는 모든 표의 이름 */
export async function listTables(): Promise<string[]> {
  const { definitions } = await asServer('GET', '/rest/v1/')
  return Object.keys(definitions)
}

/** 가상 학생을 만들어 로그인하고, 시험이 끝나면 지운다. 이름과 사진은 Google이 주는 값을 흉내 낸다. */
export async function withStudent(run: (student: Student) => Promise<void>) {
  const email = `student-${crypto.randomUUID()}@example.com`
  const user = await asServer('POST', '/auth/v1/admin/users', {
    email,
    email_confirm: true,
    user_metadata: { full_name: '가상 이름', picture: 'https://example.com/photo.png' },
  })

  try {
    const link = await asServer('POST', '/auth/v1/admin/generate_link', {
      type: 'magiclink',
      email,
    })
    const { body: session } = await send(
      `${apiUrl}/auth/v1/verify`,
      'POST',
      { apikey: publishableKey },
      { type: 'magiclink', token_hash: link.hashed_token },
    )
    const token: string = session.access_token

    await run({
      userId: user.id,
      email,
      accessToken: token,
      request: (method, path, body) => requestApi(method, path, body, token),
      requestTable: (method, path, body) => requestTable(token, method, path, body),
    })
  } finally {
    // 시험에서 이미 탈퇴한 학생이면 지울 계정이 없다.
    await asServer('DELETE', `/auth/v1/admin/users/${user.id}`).catch((error: Error) => {
      if (!error.message.includes('user_not_found')) throw error
    })
  }
}

/** seed.sql에 있는 가상 데이터 */
export const seed = {
  gaonSchool: {
    id: '00000000-0000-4000-8000-000000000101',
    name: '가온대학교',
    coordinates: { latitude: 37.589, longitude: 127.005 } satisfies Coordinates,
  },
  nuriSchoolId: '00000000-0000-4000-8000-000000000102',
  hallNoticeId: '00000000-0000-4000-8000-000000000404',
  hallPostId: '00000000-0000-4000-8000-000000001404',
}
