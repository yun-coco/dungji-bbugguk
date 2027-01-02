import type { Logger } from 'pino'

import type { CallDatabase } from './database.ts'
import { type AdminEmail, toEmail } from './emailText.ts'
import { type Delivery, toPushText } from './pushText.ts'
import type { SendEmail, SendPush } from './senders.ts'

/** 한 요청에 담는 푸시 수. https://docs.expo.dev/push-notifications/sending-notifications/ */
const pushLimit = 100
/** 응답을 기다리는 시간. DB는 1분 동안 결과가 없으면 응답이 없었다고 본다. */
const answerTimeout = 30_000

export type Dependencies = {
  callDatabase: CallDatabase
  sendPush: SendPush
  sendEmail: SendEmail
  logger: Logger
}

function toMessage(error: unknown) {
  return error instanceof Error ? error.message : String(error)
}

/** 발송 묶음 하나를 보내고 기기마다의 결과를 만든다. 응답이 없으면 모두 접수 여부를 모르는 것으로 남긴다. */
async function sendDeliveries(deliveries: readonly Delivery[], { sendPush, logger }: Dependencies) {
  const messages = deliveries.map((delivery) => ({
    to: delivery.pushToken,
    ...toPushText(delivery),
    data: { noticeId: delivery.noticeId },
  }))

  try {
    const results = await sendPush(messages, AbortSignal.timeout(answerTimeout))
    return deliveries.map(
      (_, index) => results[index] ?? { status: 'unknown', errorMessage: '응답에 결과가 없음' },
    )
  } catch (error) {
    const errorMessage = toMessage(error)
    logger.warn({ event: 'push_unanswered', count: deliveries.length, errorMessage })
    return deliveries.map(() => ({ status: 'unknown', errorMessage }))
  }
}

/** 지금 보낼 푸시를 모두 보낸다. 다시 보낼 기기는 1분 뒤에 DB가 골라 준다. */
async function sendPushes(dependencies: Dependencies) {
  const { callDatabase, logger } = dependencies
  await callDatabase('prepare_notifications')

  while (true) {
    const deliveries = await callDatabase<Delivery[]>('claim_deliveries', { p_limit: pushLimit })
    if (deliveries.length === 0) return

    const results = await sendDeliveries(deliveries, dependencies)
    await callDatabase('record_deliveries', {
      p_results: deliveries.map(({ notificationId, deviceId, attempt }, index) => ({
        notificationId,
        deviceId,
        attempt,
        ...results[index],
      })),
    })
    const sent = results.filter(({ status }) => status === 'sent').length
    logger.info({ event: 'push_finished', sent, notSent: results.length - sent })
  }
}

/** 기다리는 관리자 메일을 보낸다. 실패하면 실패로 남기고 다시 보내지 않는다. */
async function sendEmails({ callDatabase, sendEmail, logger }: Dependencies) {
  await callDatabase('check_daily_run')

  for (const email of await callDatabase<AdminEmail[]>('list_admin_emails')) {
    const { type, id } = email
    let status = 'sent'
    try {
      await sendEmail(toEmail(email), AbortSignal.timeout(answerTimeout))
    } catch (error) {
      status = 'failed'
      logger.error({ event: 'email_failed', type, id, errorMessage: toMessage(error) })
    }
    await callDatabase('record_admin_email', { p_type: type, p_id: id, p_status: status })
  }
}

/** 워커가 한 번 도는 일. 푸시에서 문제가 생겨도 관리자 메일은 보낸다. */
export async function runOnce(dependencies: Dependencies) {
  for (const task of [sendPushes, sendEmails]) {
    try {
      await task(dependencies)
    } catch (error) {
      dependencies.logger.error({
        event: 'task_failed',
        task: task.name,
        errorMessage: toMessage(error),
      })
    }
  }
}
