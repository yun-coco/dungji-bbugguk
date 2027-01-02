import type { SupabaseContext } from '@supabase/server'
import { createAdminClient } from '@supabase/server/core'

import { readBody } from '../_shared/requests.ts'
import { ApiError, failure, success, toApiError } from '../_shared/responses.ts'
import { findReviewReasons } from './checks.ts'
import {
  parseBoardId,
  parsePost,
  parseResult,
  parseRound,
  type Post,
  toEvidence,
  toPostValues,
} from './requests.ts'

type AdminClient = SupabaseContext['supabaseAdmin']

/** 길이와 내용이 드러나지 않게 두 글자를 해시로 바꿔 비교한다. */
async function isSameText(a: string, b: string) {
  const [hashA, hashB] = await Promise.all(
    [a, b].map(async (text) => {
      const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
      return new Uint8Array(hash)
    }),
  )
  return hashA!.every((byte, index) => byte === hashB![index])
}

/** 수집 전용 토큰인지 확인한다. 학생 로그인과 서버 비밀 키로는 들어올 수 없다. */
async function requireCrawlToken(request: Request) {
  const expected = Deno.env.get('CRAWL_TOKEN')
  const received = request.headers.get('authorization')?.match(/^Bearer (\S+)$/)?.[1]
  if (!expected || !received || !(await isSameText(received, expected))) {
    throw new ApiError('crawl_denied')
  }
}

async function callDatabase(admin: AdminClient, name: string, parameters = {}): Promise<unknown> {
  const { data, error } = await admin.rpc(name, parameters)
  if (error) throw toApiError(error)
  return data
}

/** 원문 주소가 게시판과 같은 사이트인지 확인한다. 속은 AI가 다른 주소를 학생에게 보여 주지 못한다. */
async function requireBoardSite(admin: AdminClient, boardId: string, url: string) {
  const { data, error } = await admin
    .from('board')
    .select('list_url')
    .eq('id', boardId)
    .maybeSingle()
  if (error) throw error
  if (!data) throw new ApiError('board_not_started')
  const [postHost, boardHost] = [url, data.list_url].map((address) =>
    new URL(address).hostname.replace(/^www\./, ''),
  )
  if (postHost !== boardHost) throw new ApiError('url_mismatch')
}

/** 읽은 글을 검사하고 저장한다. 게시할지 운영자에게 맡길지는 검사 결과로 정한다. */
async function savePost(admin: AdminClient, boardId: string, post: Post) {
  await requireBoardSite(admin, boardId, post.url)
  const { recruitment, ...source } = post
  const values = recruitment && toPostValues(recruitment)
  return callDatabase(admin, 'save_post', {
    p_board_id: boardId,
    p_post: { ...source, values, evidence: recruitment && toEvidence(recruitment) },
    p_reasons: recruitment && values ? findReviewReasons(recruitment, values) : [],
  })
}

/** 주소와 방식에 맞는 일을 한다. 수집에 필요한 것만 있고 회원 정보를 다루는 길은 없다. */
async function handle(request: Request, admin: AdminClient): Promise<unknown> {
  const [resource, id, action, ...rest] = new URL(request.url).pathname
    .split('/')
    .filter(Boolean)
    .slice(1)
  if (rest.length > 0) throw new ApiError('not_found')

  if (id === undefined) {
    switch (`${request.method} ${resource}`) {
      case 'POST run':
        return callDatabase(admin, 'start_run')
      case 'GET regions':
        return callDatabase(admin, 'list_region_groups')
      default:
        throw new ApiError('not_found')
    }
  }

  switch (`${request.method} ${resource} ${action}`) {
    case 'POST rounds finish':
      return callDatabase(admin, 'finish_round', { p_round: parseRound(id) })
    case 'POST boards start':
      return callDatabase(admin, 'start_attempt', { p_board_id: parseBoardId(id) })
    case 'POST boards posts':
      return savePost(admin, parseBoardId(id), parsePost(await readBody(request)))
    case 'POST boards finish': {
      const { status, errorType, errorMessage } = parseResult(await readBody(request))
      return callDatabase(admin, 'finish_attempt', {
        p_board_id: parseBoardId(id),
        p_status: status,
        p_error_type: errorType,
        p_error_message: errorMessage,
      })
    }
    default:
      throw new ApiError('not_found')
  }
}

Deno.serve(async (request) => {
  try {
    await requireCrawlToken(request)
    return success((await handle(request, createAdminClient())) ?? null)
  } catch (error) {
    return failure(error)
  }
})
