import type { EventName, EventProperties } from './types'

/** 분석 도구 하나(GA4, Amplitude)에 이벤트를 보내는 연결 */
export interface AnalyticsAdapter {
  track: (name: EventName, properties: EventProperties) => void
}

/**
 * 여러 분석 도구에 같은 이벤트를 보내는 전송기를 만든다.
 * 한 도구가 실패해도 다른 도구와 호출한 화면에는 영향이 없다.
 * @param getAdapters 지금 켜져 있는 도구 목록
 */
export function createTracker(getAdapters: () => readonly AnalyticsAdapter[]) {
  let pageViewSent = false
  const submittedIds = new Set<string>()

  /** 켜진 모든 도구에 이벤트를 보낸다. */
  const track = (name: EventName, properties: EventProperties): void => {
    for (const adapter of getAdapters()) {
      try {
        adapter.track(name, properties)
      } catch {
        // 분석 실패는 화면·신청을 막지 않는다.
      }
    }
  }

  return {
    track,
    /** page_view는 페이지를 연 뒤 한 번만 보낸다(다시 그려져도 중복 없음). */
    trackPageViewOnce: (properties: EventProperties): void => {
      if (pageViewSent) return
      pageViewSent = true
      track('page_view', properties)
    },
    /**
     * signup_success를 제출 ID마다 한 번만 보낸다. 같은 제출의 신호가 두 번 와도 1회, 새 제출(재신청)은 또 보낸다.
     * @param submissionId Tally 제출 ID(분석 도구에는 보내지 않는다)
     * @param properties 이벤트 속성
     */
    trackSignupSuccessOnce: (submissionId: string, properties: EventProperties): void => {
      if (submittedIds.has(submissionId)) return
      submittedIds.add(submissionId)
      track('signup_success', properties)
    },
  }
}
