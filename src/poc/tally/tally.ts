/**
 * Phase 2 D05 Tally PoC 전용 도우미.
 * 실제 신청 기능(Phase 6)에서 그대로 쓰지 않으며, PoC가 끝나면 삭제한다.
 * 참고: https://developers.tally.so/widgets/popups , https://developers.tally.so/widgets/events
 */

export const TALLY_SCRIPT_SRC = 'https://tally.so/widgets/embed.js'
export const TALLY_ORIGIN = 'https://tally.so'

export type CtaSource = 'hero' | 'sticky' | 'bottom'

export type UtmKey = 'source' | 'medium' | 'campaign' | 'content'

export const UTM_KEYS: readonly UtmKey[] = ['source', 'medium', 'campaign', 'content']

interface TallySubmissionField {
  title: string
  type: string
  answer?: { value?: unknown }
}

/** Tally 제출 콜백이 넘겨주는 값 중 PoC에서 확인할 것만 정의한다. */
export interface TallySubmissionMeta {
  id: string
  respondentId: string
  formId: string
  fields?: TallySubmissionField[]
}

/**
 * 제출 값 중 숨은 필드(HIDDEN_FIELDS)만 "이름=값" 문자열로 만든다.
 * 전화번호 등 응답자가 입력한 답변은 읽지 않는다.
 */
export function describeHiddenFields(fields: TallySubmissionField[] | undefined): string {
  if (!fields) return '숨은 필드 없음'
  const hidden = fields
    .filter((field) => field.type === 'HIDDEN_FIELDS')
    .map((field) => `${field.title}=${String(field.answer?.value ?? '')}`)
  return hidden.length > 0 ? hidden.join(', ') : '숨은 필드 없음'
}

/** Tally.openPopup 옵션 중 PoC에서 쓰는 것만 정의한다. */
export interface TallyPopupOptions {
  layout?: 'default' | 'modal'
  width?: number
  overlay?: boolean
  hiddenFields?: Record<string, string>
  onOpen?: () => void
  onClose?: () => void
  onPageView?: (page: number) => void
  onSubmit?: (payload: TallySubmissionMeta) => void
}

interface TallyWidget {
  openPopup: (formId: string, options?: TallyPopupOptions) => void
  closePopup: (formId: string) => void
}

declare global {
  interface Window {
    Tally?: TallyWidget
  }
}

let scriptPromise: Promise<TallyWidget> | null = null

/**
 * Tally 위젯 스크립트를 처음 필요할 때 한 번만 불러온다.
 * 실패하면 다음 클릭에서 다시 시도할 수 있게 상태를 비운다.
 */
export function loadTallyScript(): Promise<TallyWidget> {
  if (window.Tally) return Promise.resolve(window.Tally)
  if (scriptPromise) return scriptPromise

  scriptPromise = new Promise<TallyWidget>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = TALLY_SCRIPT_SRC
    script.async = true
    script.onload = () => {
      if (window.Tally) {
        resolve(window.Tally)
      } else {
        reject(new Error('script_loaded_without_tally'))
      }
    }
    script.onerror = () => reject(new Error('script_load_failed'))
    document.body.appendChild(script)
  }).catch((error: unknown) => {
    scriptPromise = null
    throw error
  })

  return scriptPromise
}

const SAFE_UTM_PATTERN = /^[a-z0-9_]{1,50}$/

/**
 * 주소의 utm_* 값을 읽는다. 소문자·숫자·밑줄 50자 이하가 아니면 unknown으로 바꾼다.
 * PoC 전용 단순 규칙이며, 실제 allowlist·First Touch 저장은 D19에서 구현한다.
 */
export function readUtmFromUrl(search: string): Record<UtmKey, string> {
  const params = new URLSearchParams(search)
  const result = {} as Record<UtmKey, string>
  for (const key of UTM_KEYS) {
    const value = params.get(`utm_${key}`) ?? ''
    result[key] = SAFE_UTM_PATTERN.test(value) ? value : 'unknown'
  }
  return result
}

/** Tally 숨은 필드로 보낼 값을 만든다. */
export function buildHiddenFields(
  utm: Record<UtmKey, string>,
  ctaSource: CtaSource,
): Record<string, string> {
  return {
    first_utm_source: utm.source,
    first_utm_medium: utm.medium,
    first_utm_campaign: utm.campaign,
    first_utm_content: utm.content,
    cta_source: ctaSource,
  }
}

/** 팝업이 안 될 때 쓰는 직접 링크를 만든다. 숨은 필드는 query로 전달한다. */
export function buildDirectLink(formId: string, hiddenFields: Record<string, string>): string {
  const query = new URLSearchParams(hiddenFields).toString()
  return `${TALLY_ORIGIN}/r/${encodeURIComponent(formId)}?${query}`
}

export interface TallyMessage {
  event: string
  submissionId?: string
}

/**
 * Tally iframe이 보낸 postMessage를 해석한다.
 * 출처가 tally.so가 아니거나 Tally 이벤트가 아니면 null을 돌려준다.
 * 제출 이벤트에서는 제출 ID만 꺼내고 답변은 버린다.
 */
export function parseTallyMessage(origin: string, data: unknown): TallyMessage | null {
  if (origin !== TALLY_ORIGIN || typeof data !== 'string' || !data.includes('Tally.')) {
    return null
  }
  try {
    const parsed: unknown = JSON.parse(data)
    if (typeof parsed !== 'object' || parsed === null || !('event' in parsed)) return null
    const event = String(parsed.event)
    let submissionId: string | undefined
    if ('payload' in parsed && typeof parsed.payload === 'object' && parsed.payload !== null) {
      const payload = parsed.payload as Record<string, unknown>
      if (event === 'Tally.FormSubmitted' && typeof payload.id === 'string') {
        submissionId = payload.id
      }
    }
    return { event, submissionId }
  } catch {
    return null
  }
}
