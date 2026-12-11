import * as amplitude from '@amplitude/analytics-browser'
import type { AnalyticsAdapter } from './tracker'

/**
 * Amplitude를 시작한다. 자동 수집(페이지 주소·유입 경로 포함)·원격 설정·IP 추적을 끈다.
 * 준비가 끝나기 전에 보낸 이벤트는 SDK가 쌓아 두었다가 순서대로 보낸다.
 * 서버 지역은 기본값(미국)이다.
 * @param apiKey Amplitude 브라우저용 공개 API 키
 */
export function startAmplitude(apiKey: string): AnalyticsAdapter {
  amplitude
    .init(apiKey, {
      autocapture: false,
      remoteConfig: { fetchRemoteConfig: false },
      trackingOptions: { ipAddress: false },
    })
    .promise.catch(() => {
      // 분석 실패는 화면·신청을 막지 않는다.
    })

  return {
    track: (name, properties) => {
      amplitude.track(name, properties).promise.catch(() => {
        // 전송 실패는 기록하지 않고 버린다.
      })
    },
  }
}
