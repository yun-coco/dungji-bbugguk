import type { Email } from './senders.ts'

/** list_admin_emails가 주는 메일 하나 */
export type AdminEmail = { id: string } & (
  | {
      type: 'failure' | 'recovery'
      boardName: string
      lastSuccessAt: string | null
      cause: string
      retryCount: number
      recoveredAt: string | null
    }
  | { type: 'alert'; cause: string }
  | { type: 'inquiry'; content: string; createdAt: string }
)

/** 한국시간으로 쓴다. */
function formatTime(time: string | null) {
  if (time === null) return '없음'
  return new Date(time).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' })
}

function toContent(email: AdminEmail): [subject: string, lines: string[]] {
  switch (email.type) {
    case 'failure':
      return [
        `수집 장애: ${email.boardName}`,
        [
          `게시판: ${email.boardName}`,
          `마지막 성공 시각: ${formatTime(email.lastSuccessAt)}`,
          `오류 원인: ${email.cause}`,
          `재시도 횟수: ${email.retryCount}회`,
        ],
      ]
    case 'recovery':
      return [
        `수집 복구: ${email.boardName}`,
        [`게시판: ${email.boardName}`, `수집 성공 시각: ${formatTime(email.recoveredAt)}`],
      ]
    case 'alert':
      return [`수집·발송 점검 경보(${email.id})`, [email.cause]]
    case 'inquiry':
      // 답장할 이메일 주소는 메일에 싣지 않는다. 문의 번호로 DB에서 찾는다.
      return [
        '새 제안·문의',
        [`접수 시각: ${formatTime(email.createdAt)}`, `문의 번호: ${email.id}`, '', email.content],
      ]
  }
}

/** 관리자에게 보낼 제목과 본문 */
export function toEmail(email: AdminEmail): Email {
  const [subject, lines] = toContent(email)
  return {
    key: `${email.type}-${email.id}`,
    subject: `[둥지뻐꾹] ${subject}`,
    text: lines.join('\n'),
  }
}
