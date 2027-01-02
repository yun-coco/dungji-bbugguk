/** 오류 코드마다 HTTP 상태와 안내 문구. 앱은 문구를 학생에게 그대로 보여 준다. */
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

  // 아래는 수집 작업만 받는다.
  crawl_denied: [401, '수집 토큰이 맞지 않는다.'],
  run_not_started: [409, '오늘 수집을 시작하지 않았다. POST /run을 먼저 부른다.'],
  run_finished: [409, '오늘 수집은 최종 점검까지 끝났다.'],
  wrong_round: [409, '아직 시작하지 않은 회차다. POST /run으로 지금 회차를 확인한다.'],
  boards_running: [409, '끝내지 않은 게시판이 있다. 결과를 먼저 남긴다.'],
  board_not_in_round: [409, '지금 회차에서 읽을 게시판이 아니다.'],
  board_not_started: [
    409,
    '읽기 시작한 게시판이 아니다. POST /boards/<게시판 ID>/start를 먼저 부른다.',
  ],
  unknown_facility: [400, '이 게시판이 안내하는 시설이 아니다. 시작할 때 받은 시설 ID만 쓴다.'],
  unknown_post: [400, 'updatesPostId에 적은 글이 저장돼 있지 않다. 처음 모집 글을 먼저 저장한다.'],
  audience_mismatch: [400, '기숙사는 schools로, 지역학사는 regions로만 모집 대상을 적는다.'],
  url_mismatch: [400, '원문 주소가 게시판과 같은 사이트가 아니다.'],

  server_error: [500, '잠시 문제가 생겼어요. 조금 뒤에 다시 시도해 주세요.'],
} as const satisfies Record<string, readonly [status: number, message: string]>

type ErrorCode = keyof typeof errors

/** 이유를 요청한 쪽에 알릴 수 있는 오류. 어느 항목이 틀렸는지는 detail에 적는다. */
export class ApiError extends Error {
  readonly code: ErrorCode
  readonly detail?: string

  constructor(code: ErrorCode, detail?: string) {
    super(code)
    this.code = code
    this.detail = detail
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
  const detail = error instanceof ApiError ? error.detail : undefined
  return Response.json({ error: { code, message, detail } }, { status })
}

/** Supabase 로그에 남긴다. 상세 내용에는 학생 정보가 섞일 수 있어 코드와 문구만 적는다. */
function logError(error: unknown) {
  const { code, message } = (error ?? {}) as { code?: string; message?: string }
  console.error(JSON.stringify({ event: 'api_error', code, message }))
}
