/**
 * Tally 팝업 위젯을 불러오고 직접 링크를 만든다.
 * 참고: https://developers.tally.so/widgets/popups
 */
const TALLY_SCRIPT_SRC = 'https://tally.so/widgets/embed.js'
const TALLY_ORIGIN = 'https://tally.so'
/** 이 시간 안에 스크립트나 팝업 안의 폼이 오지 않으면 실패로 본다. */
export const LOAD_TIMEOUT_MS = 10_000

/** 신청 버튼의 위치. Tally 숨은 필드 cta_source로 보낸다. */
export type CtaSource = 'hero' | 'sticky' | 'bottom'

/**
 * 제출 콜백이 넘겨주는 값 중 쓰는 것. 답변(전화번호 등)이 함께 오지만 읽지 않는다.
 * id는 제출마다 새로 생기는 Tally 제출 ID다(D05 확인).
 */
export interface TallySubmitPayload {
  id: string
}

/** Tally.openPopup 옵션 중 쓰는 것만 정의한다. */
export interface TallyPopupOptions {
  layout?: 'default' | 'modal'
  width?: number
  overlay?: boolean
  hiddenFields?: Record<string, string>
  onOpen?: () => void
  onClose?: () => void
  onSubmit?: (payload: TallySubmitPayload) => void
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
 * 실패하면 script 태그를 지우고 다음 클릭에서 다시 시도할 수 있게 상태를 비운다.
 */
export function loadTallyScript(): Promise<TallyWidget> {
  if (window.Tally) return Promise.resolve(window.Tally)
  if (scriptPromise) return scriptPromise

  const script = document.createElement('script')
  scriptPromise = new Promise<TallyWidget>((resolve, reject) => {
    const timeout = window.setTimeout(
      () => reject(new Error('script_load_timeout')),
      LOAD_TIMEOUT_MS,
    )
    script.src = TALLY_SCRIPT_SRC
    script.async = true
    script.onload = () => {
      window.clearTimeout(timeout)
      if (window.Tally) {
        resolve(window.Tally)
      } else {
        reject(new Error('script_loaded_without_tally'))
      }
    }
    script.onerror = () => {
      window.clearTimeout(timeout)
      reject(new Error('script_load_failed'))
    }
    document.body.appendChild(script)
  }).catch((error: unknown) => {
    script.remove()
    scriptPromise = null
    throw error
  })

  return scriptPromise
}

/**
 * 팝업이 안 될 때 쓰는 직접 링크를 만든다. 숨은 필드는 query로 전달한다.
 * @param formId Tally 폼 ID
 * @param hiddenFields Tally 숨은 필드
 */
export function buildDirectLink(formId: string, hiddenFields: Record<string, string>): string {
  const query = new URLSearchParams(hiddenFields).toString()
  return `${TALLY_ORIGIN}/r/${encodeURIComponent(formId)}?${query}`
}
