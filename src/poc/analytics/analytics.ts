/**
 * Phase 2 D06 Analytics PoC 전용 도우미.
 * 실제 분석 모듈(D19, src/lib/analytics)에서 그대로 쓰지 않으며, PoC가 끝나면 삭제한다.
 */
import * as amplitude from '@amplitude/analytics-browser'
import type { CtaSource } from '@/features/signup/tally'
import type { UtmKey } from './utm'

export type EventName = 'page_view' | 'cta_click' | 'signup_form_view' | 'signup_success'

export type ToolStatus = 'off' | 'loading' | 'ready' | 'failed'

export interface AnalyticsKeys {
  amplitudeApiKey: string
  gaMeasurementId: string
}

declare global {
  interface Window {
    dataLayer?: unknown[]
  }
}

/** 허용된 utm 값만 남긴 주소를 만든다. 그 밖의 query와 hash는 버린다. */
export function buildSafeUrl(
  origin: string,
  pathname: string,
  utm: Record<UtmKey, string>,
): string {
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(utm)) {
    if (value !== 'unknown') query.set(`utm_${key}`, value)
  }
  const search = query.toString()
  return search ? `${origin}${pathname}?${search}` : `${origin}${pathname}`
}

/** referrer는 출처(도메인)까지만 남긴다. */
export function buildSafeReferrer(referrer: string): string {
  try {
    return new URL(referrer).origin
  } catch {
    return ''
  }
}

/** 모든 이벤트에 붙이는 속성을 만든다. */
export function buildEventProperties(
  utm: Record<UtmKey, string>,
  ctaSource?: CtaSource,
): Record<string, string> {
  return {
    first_utm_source: utm.source,
    first_utm_medium: utm.medium,
    first_utm_campaign: utm.campaign,
    first_utm_content: utm.content,
    ...(ctaSource && { cta_source: ctaSource }),
  }
}

/** gtag 호출을 dataLayer에 쌓는다. 스크립트가 늦게 도착해도 순서대로 처리된다. */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function gtag(..._args: unknown[]): void {
  window.dataLayer = window.dataLayer ?? []
  // gtag.js는 배열이 아닌 arguments 객체만 명령으로 해석한다.
  // eslint-disable-next-line prefer-rest-params
  window.dataLayer.push(arguments)
}

let amplitudeStarted = false
let gaStarted = false

/** GA4를 시작한다. 자동 page_view를 끄고 안전한 주소만 넘긴다. */
function startGa(
  measurementId: string,
  utm: Record<UtmKey, string>,
  onStatus: (status: ToolStatus) => void,
): void {
  gaStarted = true
  // config에 넣은 값은 적용되지 않았다(D06 확인). 반드시 config보다 먼저 set으로 넣는다.
  gtag('set', {
    send_page_view: false,
    page_location: buildSafeUrl(window.location.origin, window.location.pathname, utm),
    page_referrer: buildSafeReferrer(document.referrer),
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  })
  gtag('js', new Date())
  gtag('config', measurementId)
  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`
  script.onload = () => onStatus('ready')
  script.onerror = () => onStatus('failed')
  onStatus('loading')
  document.head.appendChild(script)
}

/** Amplitude를 시작한다. 자동 수집과 원격 설정을 끈다. */
function startAmplitude(apiKey: string, onStatus: (status: ToolStatus) => void): void {
  amplitudeStarted = true
  onStatus('loading')
  amplitude
    .init(apiKey, {
      autocapture: false,
      remoteConfig: { fetchRemoteConfig: false },
      trackingOptions: { ipAddress: false },
    })
    .promise.then(() => onStatus('ready'))
    .catch(() => onStatus('failed'))
}

/** 키가 있는 도구만 한 번 시작한다. 한쪽 실패는 다른 쪽에 영향을 주지 않는다. */
export function startAnalytics(
  keys: AnalyticsKeys,
  utm: Record<UtmKey, string>,
  onStatus: (tool: 'amplitude' | 'ga4', status: ToolStatus) => void,
): void {
  if (keys.gaMeasurementId && !gaStarted) {
    try {
      startGa(keys.gaMeasurementId, utm, (status) => onStatus('ga4', status))
    } catch {
      onStatus('ga4', 'failed')
    }
  }
  if (keys.amplitudeApiKey && !amplitudeStarted) {
    try {
      startAmplitude(keys.amplitudeApiKey, (status) => onStatus('amplitude', status))
    } catch {
      onStatus('amplitude', 'failed')
    }
  }
}

/** 두 도구에 같은 이벤트를 보낸다. 초기화 전 호출은 각 SDK의 대기열에 쌓인다. */
export function track(name: EventName, properties: Record<string, string>): void {
  if (gaStarted) {
    try {
      gtag('event', name, properties)
    } catch {
      // 분석 실패는 화면 동작을 막지 않는다.
    }
  }
  if (amplitudeStarted) {
    try {
      amplitude.track(name, properties)
    } catch {
      // 분석 실패는 화면 동작을 막지 않는다.
    }
  }
}
