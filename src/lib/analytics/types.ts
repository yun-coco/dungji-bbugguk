import type { CtaSource } from '@/features/signup/tally'

/** 분석 이벤트 이름. 원본: TECH_SPEC 분석 FR06–07/11 이벤트 표 */
export type EventName =
  | 'page_view'
  | 'cta_click'
  | 'signup_form_view'
  | 'signup_form_close'
  | 'signup_success'
  | 'signup_error'

/**
 * signup_error의 원인. 원문 오류 메시지 대신 미리 정한 값만 보낸다.
 * - script_load_failed: Tally 스크립트를 불러오지 못함
 * - script_load_timeout: Tally 스크립트가 제한 시간 안에 오지 않음
 * - form_load_timeout: 스크립트는 왔지만 팝업 안의 폼이 제한 시간 안에 뜨지 않음
 */
export type SignupErrorType = 'script_load_failed' | 'script_load_timeout' | 'form_load_timeout'

export type UtmKey = 'source' | 'medium' | 'campaign' | 'content'

/** UTM 네 값. 허용 목록에 없으면 'unknown'이다. */
export type UtmValues = Record<UtmKey, string>

export const UTM_KEYS: readonly UtmKey[] = ['source', 'medium', 'campaign', 'content']

/** 모든 이벤트에 붙는 속성(First Touch) */
export interface FirstTouchProperties {
  first_utm_source: string
  first_utm_medium: string
  first_utm_campaign: string
  first_utm_content: string
}

/** 이벤트 속성. 개인정보·폼 응답·원문 주소는 넣지 않는다. */
export type EventProperties = FirstTouchProperties & {
  cta_source?: CtaSource
  error_type?: SignupErrorType
}
