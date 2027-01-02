import type { Logger } from 'pino'

import type { SendEmail, SendPush } from './senders.ts'

/** 실제로 보내지 않고 내용만 기록하는 발송기. 기기 토큰은 기록하지 않는다. */
export function createFakeSenders(logger: Logger): { sendPush: SendPush; sendEmail: SendEmail } {
  return {
    sendPush: (messages) => {
      for (const { title, body, data } of messages) {
        logger.info({ event: 'fake_push', title, body, noticeId: data.noticeId })
      }
      return Promise.resolve(messages.map(() => ({ status: 'sent' })))
    },
    sendEmail: ({ subject }) => {
      logger.info({ event: 'fake_email', subject })
      return Promise.resolve()
    },
  }
}
