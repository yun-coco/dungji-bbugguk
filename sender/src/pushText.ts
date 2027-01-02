/** claim_deliveries가 주는 발송 하나. 날짜는 YYYY-MM-DD, 시각은 HH:mm이고 모르면 null이다. */
export type Delivery = {
  notificationId: string
  deviceId: string
  attempt: number
  pushToken: string
  kind: 'new' | 'extended' | 'shortened' | 'cancelled' | 'corrected' | 'apply_start' | 'deadline'
  deadlineStage: 'd7' | 'd3' | 'd1' | 'd0' | null
  includesApplyStart: boolean
  noticeId: string
  noticeTitle: string
  deadlineDate: string | null
  deadlineTime: string | null
  previousDeadlineDate: string | null
  previousDeadlineTime: string | null
}

const newsTitles = {
  new: '새 모집 공고가 올라왔어요',
  extended: '마감이 연장됐어요',
  shortened: '마감이 앞당겨졌어요',
  cancelled: '모집이 취소됐어요',
  corrected: '공고 내용이 바뀌었어요',
  apply_start: '오늘 접수를 시작해요',
}

const stageLabels = { d7: '마감 7일 전', d3: '마감 3일 전', d1: '마감 1일 전', d0: '오늘 마감' }

/** "12월 20일 18:00"처럼 쓴다. */
function formatDeadline(date: string | null, time: string | null) {
  if (date === null) return '마감 미확인'
  const [, month, day] = date.split('-').map(Number)
  return `${month}월 ${day}일${time === null ? '' : ` ${time}`}`
}

function toTitle({ kind, deadlineStage, includesApplyStart }: Delivery) {
  if (kind !== 'deadline') return newsTitles[kind]
  const stage = stageLabels[deadlineStage!]
  return includesApplyStart ? `오늘 접수 시작, ${stage}이에요` : `${stage}이에요`
}

/** 알림 종류에 맞는 제목과 본문. 마지막 확인 시각은 넣지 않는다. */
export function toPushText(delivery: Delivery): { title: string; body: string } {
  const { kind, noticeTitle } = delivery
  const deadline = formatDeadline(delivery.deadlineDate, delivery.deadlineTime)
  const title = toTitle(delivery)

  switch (kind) {
    case 'extended':
    case 'shortened': {
      const previous = formatDeadline(delivery.previousDeadlineDate, delivery.previousDeadlineTime)
      return { title, body: `${noticeTitle} · ${previous} → ${deadline}` }
    }
    case 'cancelled':
      return { title, body: noticeTitle }
    default:
      return {
        title,
        body: `${noticeTitle} · ${deadline}${delivery.deadlineDate === null ? '' : ' 마감'}`,
      }
  }
}
