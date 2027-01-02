import { pino } from 'pino'

import { createDatabase } from './database.ts'
import { createFakeSenders } from './fakeSenders.ts'
import { runOnce } from './runOnce.ts'

const pollInterval = 30_000
const logger = pino()

function readSetting(name: string) {
  const value = Deno.env.get(name)
  if (!value) throw new Error(`환경변수 ${name}이 비어 있다. .env.example을 본다.`)
  return value
}

/** 설정에 맞는 발송기를 고른다. 실제 발송기는 Expo·Resend 계정을 만든 뒤 더한다. */
function createSenders(url: string) {
  const name = readSetting('SENDER')
  if (name !== 'fake') throw new Error(`발송기 ${name}은 아직 없다.`)
  // 가짜 발송기도 DB에는 보냈다고 남긴다. 학생이 있는 서버에서 켜면 알림이 사라지므로 로컬만 허용한다.
  if (!['127.0.0.1', 'localhost'].includes(new URL(url).hostname)) {
    throw new Error('가짜 발송기는 로컬 서버에서만 쓴다.')
  }
  return createFakeSenders(logger)
}

const url = readSetting('SUPABASE_URL')
const dependencies = {
  callDatabase: createDatabase(url, readSetting('SUPABASE_SECRET_KEY')),
  ...createSenders(url),
  logger,
}

// 끄라는 신호를 받으면 하던 발송의 결과까지 기록하고 멈춘다.
const stopping = Promise.withResolvers<void>()
let isStopping = false
for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  Deno.addSignalListener(signal, () => {
    isStopping = true
    stopping.resolve()
  })
}

logger.info({ event: 'started' })
while (!isStopping) {
  await runOnce(dependencies)
  let timer: ReturnType<typeof setTimeout> | undefined
  const nextPoll = new Promise<void>((resolve) => {
    timer = setTimeout(resolve, pollInterval)
  })
  await Promise.race([nextPoll, stopping.promise])
  clearTimeout(timer)
}
logger.info({ event: 'stopped' })
Deno.exit()
