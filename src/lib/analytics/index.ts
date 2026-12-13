/**
 * 랜딩 분석(D19). 원본: TECH_SPEC 분석·First Touch·v1.2 SDK 초기화, PRIVACY_REVIEW 분석 도구.
 * GA4와 Amplitude에 같은 이벤트를 보낸다. 키가 없는 도구는 켜지 않는다(로컬·Preview 기본 비활성).
 */
import type { CtaSource } from '@/features/signup/tally'
import { startAmplitude } from './amplitude'
import { loadFirstTouch } from './firstTouch'
import { startGa } from './ga4'
import { createTracker, type AnalyticsAdapter } from './tracker'
import type { FirstTouchProperties, SignupErrorType, UtmValues } from './types'
import { readFirstVisitChannel } from './utm'
import { betaUtmAllowlist, productionUtmAllowlist } from './utmAllowlist'

export type { SignupErrorType } from './types'

/** main 브랜치 빌드만 운영 허용 목록을 쓴다(vite.config의 __UTM_ALLOWLIST__). */
const allowlist = __UTM_ALLOWLIST__ === 'production' ? productionUtmAllowlist : betaUtmAllowlist

const keys = {
  gaMeasurementId: import.meta.env.VITE_GA_MEASUREMENT_ID?.trim() ?? '',
  amplitudeApiKey: import.meta.env.VITE_AMPLITUDE_API_KEY?.trim() ?? '',
}

const adapters: AnalyticsAdapter[] = []
const tracker = createTracker(() => adapters)
let started = false
let firstTouch: UtmValues | null = null

/** Local Storage를 돌려준다. 막힌 브라우저에서는 null이다. */
function getLocalStorage(): Storage | null {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

/**
 * First Touch UTM을 이벤트·숨은 필드 속성으로 돌려준다. 처음 부를 때 저장소에서 읽거나 저장한다.
 */
export function getFirstTouchProperties(): FirstTouchProperties {
  if (!firstTouch) {
    const current = readFirstVisitChannel(window.location.search, document.referrer, allowlist)
    firstTouch = loadFirstTouch(current, getLocalStorage(), allowlist)
  }
  return {
    first_utm_source: firstTouch.source,
    first_utm_medium: firstTouch.medium,
    first_utm_campaign: firstTouch.campaign,
    first_utm_content: firstTouch.content,
  }
}

/**
 * UTM을 읽은 뒤 주소창의 query를 지운다(새로고침 없이 기록만 바꾼다).
 * Tally 팝업 스크립트는 열 때마다 랜딩 주소의 query 전체를 폼 주소에 붙이고 끄는 옵션이 없어서(2026-12-10 확인),
 * 그대로 두면 허용 목록 밖의 원문(전화번호 등)이 Tally로 간다. GA4 주소는 지우기 전에 안전한 값으로 정해 둔다.
 */
function removeQueryFromAddress(): void {
  if (!window.location.search) return
  try {
    window.history.replaceState(
      window.history.state,
      '',
      window.location.pathname + window.location.hash,
    )
  } catch {
    // 주소를 바꾸지 못해도 화면은 계속 쓸 수 있다.
  }
}

/**
 * 랜딩을 열 때 한 번 부른다. 키가 있는 도구를 켜고 page_view를 한 번 보낸다.
 * 한 도구를 켜다 실패해도 다른 도구와 화면에는 영향이 없다.
 * 분석 키가 없어도 주소창의 query는 지운다(removeQueryFromAddress).
 */
export function startLandingAnalytics(): void {
  if (!started) {
    started = true
    const currentUtm = readFirstVisitChannel(window.location.search, document.referrer, allowlist)
    getFirstTouchProperties()
    removeQueryFromAddress()
    if (keys.gaMeasurementId) {
      try {
        adapters.push(startGa(keys.gaMeasurementId, currentUtm))
      } catch {
        // GA4 없이 계속한다.
      }
    }
    if (keys.amplitudeApiKey) {
      try {
        adapters.push(startAmplitude(keys.amplitudeApiKey))
      } catch {
        // Amplitude 없이 계속한다.
      }
    }
  }
  tracker.trackPageViewOnce(getFirstTouchProperties())
}

/**
 * 신청 흐름 이벤트를 보낸다.
 * @param name 이벤트 이름
 * @param ctaSource 누른 신청 버튼 위치
 */
export function trackSignupEvent(
  name: 'cta_click' | 'signup_form_view' | 'signup_form_close',
  ctaSource: CtaSource,
): void {
  tracker.track(name, { ...getFirstTouchProperties(), cta_source: ctaSource })
}

/**
 * 정상 제출마다 signup_success를 한 번 보낸다. 같은 제출 ID의 신호는 한 번만 센다.
 * @param submissionId Tally 제출 ID(분석 도구에는 보내지 않는다)
 * @param ctaSource 누른 신청 버튼 위치
 */
export function trackSignupSuccess(submissionId: string, ctaSource: CtaSource): void {
  tracker.trackSignupSuccessOnce(submissionId, {
    ...getFirstTouchProperties(),
    cta_source: ctaSource,
  })
}

/**
 * 신청 창을 열지 못했을 때 보낸다.
 * @param errorType 미리 정한 원인 값
 * @param ctaSource 누른 신청 버튼 위치
 */
export function trackSignupError(errorType: SignupErrorType, ctaSource: CtaSource): void {
  tracker.track('signup_error', {
    ...getFirstTouchProperties(),
    cta_source: ctaSource,
    error_type: errorType,
  })
}
