import { ApiError } from './responses.ts'

const uuidPattern = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i

export type Body = Record<string, unknown>

/** 본문을 읽는다. JSON 객체가 아니면 거절한다. */
export async function readBody(request: Request): Promise<Body> {
  const body = await request.json().catch(() => null)
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw new ApiError('invalid_request')
  }
  return body
}

/** 정해진 항목만 있는지 확인한다. 다른 계정의 ID 같은 값이 끼어 있으면 거절한다. */
export function requireOnly(body: Body, keys: readonly string[]) {
  const unknownKey = Object.keys(body).find((key) => !keys.includes(key))
  if (unknownKey !== undefined) throw new ApiError('invalid_request', unknownKey)
}

export function isUuid(value: unknown): value is string {
  return typeof value === 'string' && uuidPattern.test(value)
}
