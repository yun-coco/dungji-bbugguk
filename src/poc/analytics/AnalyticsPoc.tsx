import { useEffect, useMemo, useState } from 'react'
import { readUtmFromUrl } from '../tally/tally'
import {
  buildEventProperties,
  startAnalytics,
  track,
  type EventName,
  type ToolStatus,
} from './analytics'

const EVENT_BUTTONS: readonly { name: EventName; withCta: boolean }[] = [
  { name: 'cta_click', withCta: true },
  { name: 'signup_form_view', withCta: true },
  { name: 'signup_success', withCta: true },
]

const keys = {
  amplitudeApiKey: import.meta.env.VITE_AMPLITUDE_API_KEY ?? '',
  gaMeasurementId: import.meta.env.VITE_GA_MEASUREMENT_ID ?? '',
}

let pageViewSent = false

/**
 * D06 Analytics PoC 화면.
 * beta 프로젝트로 가짜 이벤트를 보내 수집·집계를 확인하는 시험 도구다.
 * page_view는 SDK 준비 전에 보내 대기열 동작을 함께 확인한다.
 */
function AnalyticsPoc() {
  const utm = useMemo(() => readUtmFromUrl(window.location.search), [])
  const [status, setStatus] = useState<Record<'amplitude' | 'ga4', ToolStatus>>({
    amplitude: 'off',
    ga4: 'off',
  })
  const [sent, setSent] = useState<string[]>([])

  useEffect(() => {
    startAnalytics(keys, utm, (tool, next) =>
      setStatus((previous) => ({ ...previous, [tool]: next })),
    )
    // StrictMode가 effect를 두 번 실행해도 page_view는 한 번만 보낸다.
    if (!pageViewSent) {
      pageViewSent = true
      track('page_view', buildEventProperties(utm))
    }
  }, [utm])

  /** 버튼 이벤트를 보내고 화면에 기록한다. */
  const send = (name: EventName, withCta: boolean) => {
    track(name, buildEventProperties(utm, withCta ? 'hero' : undefined))
    setSent((previous) => [...previous, name])
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl flex-col gap-4 p-5 text-sm">
      <h1 className="text-xl font-bold">D06 Analytics PoC</h1>
      <p>beta 프로젝트 전용 시험 화면이에요.</p>
      <p>
        Amplitude: {status.amplitude} / GA4: {status.ga4}
      </p>
      <p>
        UTM: {utm.source} / {utm.medium} / {utm.campaign} / {utm.content}
      </p>
      <div className="flex flex-wrap gap-2">
        {EVENT_BUTTONS.map(({ name, withCta }) => (
          <button
            key={name}
            type="button"
            className="rounded-lg border px-4 py-2"
            onClick={() => send(name, withCta)}
          >
            {name}
          </button>
        ))}
      </div>
      <p>보낸 이벤트: page_view{sent.map((name) => `, ${name}`)}</p>
    </main>
  )
}

export default AnalyticsPoc
