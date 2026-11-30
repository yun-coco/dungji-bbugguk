import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  buildDirectLink,
  buildHiddenFields,
  describeHiddenFields,
  loadTallyScript,
  parseTallyMessage,
  readUtmFromUrl,
  type CtaSource,
} from './tally'

type LogSource = 'page' | 'callback' | 'message'

interface LogEntry {
  id: number
  time: string
  source: LogSource
  name: string
  detail?: string
}

interface SubmissionCount {
  callback: number
  message: number
}

const CTA_SOURCES: readonly CtaSource[] = ['hero', 'sticky', 'bottom']

/**
 * 현재 시각을 HH:MM:SS.mmm 형태로 돌려준다.
 */
function formatTime(date: Date): string {
  return (
    date.toLocaleTimeString('ko-KR', { hour12: false }) +
    `.${String(date.getMilliseconds()).padStart(3, '0')}`
  )
}

/**
 * D05 Tally PoC 화면.
 * 팝업 열기/닫기/제출 신호, 숨은 필드, 재신청, 중복 신호, 직접 링크를 눈으로 확인하는 시험 도구다.
 * 답변 내용(전화번호 등)은 화면에도 기록하지 않는다.
 */
function TallyPoc() {
  const formId = import.meta.env.VITE_TALLY_FORM_ID ?? ''
  const utm = useMemo(() => readUtmFromUrl(window.location.search), [])
  const [logs, setLogs] = useState<LogEntry[]>([])
  const [submissions, setSubmissions] = useState<Record<string, SubmissionCount>>({})
  const nextLogId = useRef(1)

  /** 화면 기록에 한 줄을 추가한다. */
  const addLog = useCallback((source: LogSource, name: string, detail?: string) => {
    const entry: LogEntry = {
      id: nextLogId.current++,
      time: formatTime(new Date()),
      source,
      name,
      detail,
    }
    setLogs((previous) => [entry, ...previous])
  }, [])

  /** 제출 ID별로 콜백·메시지 신호가 몇 번 왔는지 센다. */
  const countSubmission = useCallback((submissionId: string, channel: keyof SubmissionCount) => {
    setSubmissions((previous) => {
      const current = previous[submissionId] ?? { callback: 0, message: 0 }
      return { ...previous, [submissionId]: { ...current, [channel]: current[channel] + 1 } }
    })
  }, [])

  useEffect(() => {
    /** Tally iframe의 postMessage를 받아 기록한다. */
    const handleMessage = (event: MessageEvent) => {
      const parsed = parseTallyMessage(event.origin, event.data)
      if (!parsed) {
        if (typeof event.data === 'string' && event.data.includes('Tally.')) {
          addLog('message', '출처 불일치로 무시', event.origin)
        }
        return
      }
      addLog(
        'message',
        parsed.event,
        parsed.submissionId ? `submission ${parsed.submissionId}` : undefined,
      )
      if (parsed.submissionId) countSubmission(parsed.submissionId, 'message')
    }
    window.addEventListener('message', handleMessage)
    return () => window.removeEventListener('message', handleMessage)
  }, [addLog, countSubmission])

  /** 첫 클릭에 Tally 스크립트를 불러오고 팝업을 연다. */
  const openForm = async (ctaSource: CtaSource) => {
    addLog('page', 'cta_click', ctaSource)
    if (!formId) {
      addLog('page', '폼 ID 없음', 'VITE_TALLY_FORM_ID를 설정하세요')
      return
    }
    try {
      const tally = await loadTallyScript()
      addLog('page', '스크립트 준비')
      tally.openPopup(formId, {
        layout: 'modal',
        width: 440,
        overlay: true,
        hiddenFields: buildHiddenFields(utm, ctaSource),
        onOpen: () => addLog('callback', 'onOpen', ctaSource),
        onClose: () => addLog('callback', 'onClose', ctaSource),
        onPageView: (page) => addLog('callback', 'onPageView', `page ${page}`),
        onSubmit: (payload) => {
          addLog('callback', 'onSubmit', `submission ${payload.id}`)
          addLog('callback', '숨은 필드', describeHiddenFields(payload.fields))
          countSubmission(payload.id, 'callback')
        },
      })
    } catch (error) {
      const reason = error instanceof Error ? error.message : 'unknown_error'
      addLog('page', '스크립트 실패', `${reason} → 직접 링크 사용`)
    }
  }

  const directLink = formId ? buildDirectLink(formId, buildHiddenFields(utm, 'hero')) : ''

  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl flex-col gap-6 p-5 text-sm">
      <header className="flex flex-col gap-1">
        <h1 className="text-xl font-bold">D05 Tally PoC</h1>
        <p>테스트 폼 전용 시험 화면이에요. 가짜 데이터만 입력하세요.</p>
      </header>

      <section className="flex flex-col gap-1 rounded-lg border p-4">
        <h2 className="font-semibold">설정</h2>
        <p>폼 ID: {formId || '없음 (VITE_TALLY_FORM_ID 미설정)'}</p>
        <p>
          UTM: {utm.source} / {utm.medium} / {utm.campaign} / {utm.content}
        </p>
      </section>

      <section className="flex flex-col gap-3 rounded-lg border p-4">
        <h2 className="font-semibold">팝업 열기</h2>
        <div className="flex flex-wrap gap-2">
          {CTA_SOURCES.map((ctaSource) => (
            <button
              key={ctaSource}
              type="button"
              className="min-h-12 rounded-lg border px-4 font-semibold"
              onClick={() => void openForm(ctaSource)}
            >
              {ctaSource} CTA
            </button>
          ))}
        </div>
        {directLink && (
          <a
            className="break-all underline"
            href={directLink}
            target="_blank"
            rel="noopener noreferrer"
          >
            직접 링크(대체 경로, cta_source=hero)
          </a>
        )}
      </section>

      <section className="flex flex-col gap-2 rounded-lg border p-4">
        <h2 className="font-semibold">제출 ID별 신호 횟수</h2>
        {Object.keys(submissions).length === 0 ? (
          <p>아직 제출 없음</p>
        ) : (
          <ul className="flex flex-col gap-1">
            {Object.entries(submissions).map(([submissionId, count]) => (
              <li key={submissionId}>
                {submissionId}: 콜백 {count.callback}회 · 메시지 {count.message}회
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="flex flex-col gap-2 rounded-lg border p-4">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">이벤트 기록 (최신순)</h2>
          <button
            type="button"
            className="rounded border px-3 py-1"
            onClick={() => {
              setLogs([])
              setSubmissions({})
            }}
          >
            기록 지우기
          </button>
        </div>
        <ol className="flex flex-col gap-1 font-mono text-xs">
          {logs.map((log) => (
            <li key={log.id}>
              {log.time} [{log.source}] {log.name}
              {log.detail ? ` — ${log.detail}` : ''}
            </li>
          ))}
        </ol>
      </section>
    </main>
  )
}

export default TallyPoc
