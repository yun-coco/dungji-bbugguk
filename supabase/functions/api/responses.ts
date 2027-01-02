/** 오류 코드마다 HTTP 상태와 학생에게 보여 줄 안내 문구 */
const errors = {
  signed_out: [401, '로그인이 필요해요. 다시 로그인해 주세요.'],
  account_not_found: [401, '계정을 찾을 수 없어요. 다시 로그인해 주세요.'],
  signup_required: [403, '가입을 먼저 마쳐 주세요.'],
  not_found: [404, '없는 요청이에요.'],
  device_not_found: [404, '등록된 기기가 아니에요.'],
  invalid_request: [400, '입력한 내용을 확인해 주세요.'],
  unknown_school: [400, '학교를 다시 골라 주세요.'],
  unknown_region: [400, '지역을 다시 골라 주세요.'],
  invalid_inquiry: [400, '내용을 1자 이상 1,000자 이하로 적어 주세요.'],
  server_error: [500, '잠시 문제가 생겼어요. 조금 뒤에 다시 시도해 주세요.'],
} as const satisfies Record<string, readonly [status: number, message: string]>

type ErrorCode = keyof typeof errors

/** 이유를 학생에게 알릴 수 있는 오류 */
export class ApiError extends Error {
  readonly code: ErrorCode

  constructor(code: ErrorCode) {
    super(code)
    this.code = code
  }
}

/** DB가 거절한 이유를 안내할 오류로 바꾼다. 예상하지 못한 오류는 그대로 둔다. */
export function toApiError(error: { code: string; message: string }) {
  // 우리 함수가 일부러 낸 오류(P0001)는 문구가 오류 코드다.
  if (error.code === 'P0001' && Object.hasOwn(errors, error.message)) {
    return new ApiError(error.message as ErrorCode)
  }
  // 22로 시작하면 저장할 수 없는 값이다. https://www.postgresql.org/docs/17/errcodes-appendix.html
  return error.code.startsWith('22') ? new ApiError('invalid_request') : error
}

export function success(data: unknown) {
  return Response.json({ data })
}

/** 모든 실패를 같은 모양으로 답한다. 예상하지 못한 오류만 기록한다. */
export function failure(error: unknown) {
  const code = error instanceof ApiError ? error.code : 'server_error'
  if (code === 'server_error') logError(error)
  const [status, message] = errors[code]
  return Response.json({ error: { code, message } }, { status })
}

/** Supabase 로그에 남긴다. 상세 내용에는 학생 정보가 섞일 수 있어 코드와 문구만 적는다. */
function logError(error: unknown) {
  const { code, message } = (error ?? {}) as { code?: string; message?: string }
  console.error(JSON.stringify({ event: 'api_error', code, message }))
}
