import { createSupabaseContext, type SupabaseContext } from '@supabase/server'

import { ApiError, failure, success, toApiError } from '../_shared/responses.ts'
import { readBody } from '../_shared/requests.ts'
import {
  parseConditions,
  parseDevice,
  parseInquiry,
  parseLogout,
  parseNoticeId,
} from './requests.ts'

type AdminClient = SupabaseContext['supabaseAdmin']

type Caller = {
  admin: AdminClient
  /** 로그인 정보에서 확인한 계정 ID. 요청에 적힌 계정은 받지 않는다. */
  userId: string
}

/** DB 함수를 부른다. 실패하면 학생에게 보여 줄 오류로 바꿔 던진다. */
async function callDatabase(admin: AdminClient, name: string, parameters = {}): Promise<unknown> {
  const { data, error } = await admin.rpc(name, parameters)
  if (error) throw toApiError(error)
  return data
}

/** 공고 하나. 삭제됐거나 숨긴 공고는 삭제로 알린다. */
async function getNotice(admin: AdminClient, noticeId: string) {
  const notices = (await callDatabase(admin, 'get_notices', { p_notice_id: noticeId })) as unknown[]
  return notices.length > 0 ? { status: 'found', notice: notices[0] } : { status: 'deleted' }
}

/** 로그인 계정을 지운다. 가입 정보·기기·문의·알림도 DB에서 함께 지워진다. */
async function deleteAccount({ admin, userId }: Caller) {
  const { error } = await admin.auth.admin.deleteUser(userId)
  if (error?.code === 'user_not_found') throw new ApiError('account_not_found')
  if (error) throw error
  return null
}

/** 주소와 방식에 맞는 일을 한다. 공고는 조회만 있고, 나머지는 로그인한 본인 것만 다룬다. */
async function handle(request: Request, caller: Caller): Promise<unknown> {
  const { admin, userId } = caller
  const [resource, id, ...rest] = new URL(request.url).pathname.split('/').filter(Boolean).slice(1)
  if (rest.length > 0 || (id !== undefined && resource !== 'notices')) {
    throw new ApiError('not_found')
  }

  switch (`${request.method} ${resource}`) {
    case 'GET schools':
      return callDatabase(admin, 'list_schools')
    case 'GET regions':
      return callDatabase(admin, 'list_region_groups')
    case 'GET notices':
      return id === undefined
        ? callDatabase(admin, 'get_notices')
        : getNotice(admin, parseNoticeId(id))

    case 'GET member':
      return callDatabase(admin, 'get_member', { p_user_id: userId })
    case 'PUT member': {
      const { schoolId, regionCodes } = parseConditions(await readBody(request))
      return callDatabase(admin, 'save_member', {
        p_user_id: userId,
        p_school_id: schoolId,
        p_region_codes: regionCodes,
      })
    }
    case 'DELETE member':
      return deleteAccount(caller)

    case 'PUT device': {
      const device = parseDevice(await readBody(request))
      return callDatabase(admin, 'save_device', {
        p_user_id: userId,
        p_installation_id: device.installationId,
        p_push_token: device.pushToken,
        p_permission_granted: device.permissionGranted,
      })
    }
    case 'DELETE device': {
      const { installationId } = parseLogout(await readBody(request))
      return callDatabase(admin, 'disconnect_device', {
        p_user_id: userId,
        p_installation_id: installationId,
      })
    }

    case 'POST inquiries': {
      const { content } = parseInquiry(await readBody(request))
      return callDatabase(admin, 'create_inquiry', { p_user_id: userId, p_content: content })
    }

    default:
      throw new ApiError('not_found')
  }
}

Deno.serve(async (request) => {
  try {
    const { data: context, error } = await createSupabaseContext(request, { auth: 'user' })
    if (error && error.status >= 500) throw error
    const userId = context?.userClaims?.id
    if (!context || !userId) throw new ApiError('signed_out')

    return success((await handle(request, { admin: context.supabaseAdmin, userId })) ?? null)
  } catch (error) {
    return failure(error)
  }
})
