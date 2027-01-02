import { ApiError } from './responses.ts'

const uuidPattern = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i
const regionCodePattern = /^\d{10}$/
const maxInquiryLength = 1000
const maxTokenLength = 200

type Body = Record<string, unknown>

/** 본문을 읽는다. JSON 객체가 아니면 거절한다. */
export async function readBody(request: Request): Promise<Body> {
  const body = await request.json().catch(() => null)
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw new ApiError('invalid_request')
  }
  return body
}

/** 정해진 항목만 있는지 확인한다. 다른 계정의 ID 같은 값이 끼어 있으면 거절한다. */
function requireOnly(body: Body, keys: readonly string[]) {
  if (Object.keys(body).some((key) => !keys.includes(key))) throw new ApiError('invalid_request')
}

/** 비어 있지 않고 너무 길지 않은 글자인지 확인한다. */
function isToken(value: unknown): value is string {
  return typeof value === 'string' && value.trim() !== '' && value.length <= maxTokenLength
}

export function parseNoticeId(id: string) {
  if (!uuidPattern.test(id)) throw new ApiError('invalid_request')
  return id
}

/** 가입 정보: 학교 한 곳과 연고지역 0곳 이상 */
export function parseConditions(body: Body) {
  requireOnly(body, ['schoolId', 'regionCodes'])
  const { schoolId, regionCodes } = body
  if (typeof schoolId !== 'string' || !uuidPattern.test(schoolId)) {
    throw new ApiError('unknown_school')
  }
  if (
    !Array.isArray(regionCodes) ||
    !regionCodes.every((code) => typeof code === 'string' && regionCodePattern.test(code))
  ) {
    throw new ApiError('unknown_region')
  }
  return { schoolId, regionCodes: regionCodes as string[] }
}

/** 이 기기의 알림 상태. 권한이 없으면 발송 토큰이 없을 수 있다. */
export function parseDevice(body: Body) {
  requireOnly(body, ['installationId', 'pushToken', 'permissionGranted'])
  const { installationId, pushToken, permissionGranted } = body
  if (
    !isToken(installationId) ||
    !(pushToken === null || isToken(pushToken)) ||
    typeof permissionGranted !== 'boolean'
  ) {
    throw new ApiError('invalid_request')
  }
  return { installationId, pushToken, permissionGranted }
}

/** 로그아웃할 기기 */
export function parseLogout(body: Body) {
  requireOnly(body, ['installationId'])
  if (!isToken(body.installationId)) throw new ApiError('invalid_request')
  return { installationId: body.installationId }
}

/** 제안·문의 내용. 빈 글과 1,000자를 넘는 글은 거절한다. */
export function parseInquiry(body: Body) {
  requireOnly(body, ['content'])
  const { content } = body
  if (
    typeof content !== 'string' ||
    content.trim() === '' ||
    [...content].length > maxInquiryLength
  ) {
    throw new ApiError('invalid_inquiry')
  }
  return { content }
}
