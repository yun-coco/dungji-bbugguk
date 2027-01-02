/** 밖으로 보내는 일. 실제 서비스(Expo, Resend)와 가짜가 같은 모양을 따른다. */

export type PushMessage = {
  to: string
  title: string
  body: string
  /** 앱은 이 공고의 상세를 연다. */
  data: { noticeId: string }
}

/** Expo가 메시지 하나를 접수했는지. 실패 응답이면 오류 메시지가 있다. */
export type PushResult = { status: 'sent' } | { status: 'failed'; errorMessage: string }

/**
 * 메시지를 한 요청으로 보내고 결과를 같은 순서로 받는다.
 * 접수했는지 알 수 없으면(시간 초과, 연결 끊김, 5xx 응답) 예외를 던진다.
 */
export type SendPush = (
  messages: readonly PushMessage[],
  signal: AbortSignal,
) => Promise<readonly PushResult[]>

export type Email = {
  /** 메일마다 하나인 값. 같은 메일을 다시 요청해도 한 통만 가도록 메일 서비스에 함께 보낸다. */
  key: string
  subject: string
  text: string
}

/** 관리자에게 메일을 보낸다. 보내지 못하면 예외를 던진다. */
export type SendEmail = (email: Email, signal: AbortSignal) => Promise<void>
