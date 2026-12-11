import type { AnalyticsAdapter } from './tracker'
import { UNKNOWN } from './utm'
import { UTM_KEYS, type UtmValues } from './types'

declare global {
  interface Window {
    dataLayer?: unknown[]
  }
}

/**
 * 허용된 utm 값만 남긴 주소를 만든다. 그 밖의 query와 hash는 버린다.
 * @param origin 사이트 출처
 * @param pathname 경로
 * @param utm 이번 방문에서 허용 목록을 통과한 UTM
 */
export function buildSafeUrl(origin: string, pathname: string, utm: UtmValues): string {
  const query = new URLSearchParams()
  for (const key of UTM_KEYS) {
    if (utm[key] !== UNKNOWN) query.set(`utm_${key}`, utm[key])
  }
  const search = query.toString()
  return search ? `${origin}${pathname}?${search}` : `${origin}${pathname}`
}

/**
 * referrer는 출처(도메인)까지만 남긴다.
 * @param referrer document.referrer
 */
export function buildSafeReferrer(referrer: string): string {
  try {
    return new URL(referrer).origin
  } catch {
    return ''
  }
}

/** gtag 호출을 dataLayer에 쌓는다. 스크립트가 늦게 와도 순서대로 처리된다. */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function gtag(..._args: unknown[]): void {
  window.dataLayer = window.dataLayer ?? []
  // gtag.js는 배열이 아닌 arguments 객체만 명령으로 해석한다.
  // eslint-disable-next-line prefer-rest-params
  window.dataLayer.push(arguments)
}

/**
 * GA4를 시작한다. 자동 page_view·Google 신호·광고 개인화를 끄고 안전한 주소만 넘긴다.
 * 스크립트가 실패해도 dataLayer에만 쌓이고 화면·신청에는 영향이 없다.
 * @param measurementId GA4 측정 ID
 * @param currentUtm 이번 방문에서 허용 목록을 통과한 UTM(페이지 주소에 쓴다)
 */
export function startGa(measurementId: string, currentUtm: UtmValues): AnalyticsAdapter {
  // config에 넣은 값은 적용되지 않았다(D06 확인). 반드시 config보다 먼저 set으로 넣는다.
  gtag('set', {
    send_page_view: false,
    page_location: buildSafeUrl(window.location.origin, window.location.pathname, currentUtm),
    page_referrer: buildSafeReferrer(document.referrer),
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  })
  gtag('js', new Date())
  gtag('config', measurementId)

  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`
  document.head.appendChild(script)

  return {
    track: (name, properties) => gtag('event', name, properties),
  }
}
