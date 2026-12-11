/**
 * D21 분석 집계(analytics_metrics). 무엇을 어느 기간으로 조회할지 정하고 Amplitude 응답을 행으로 바꾼다. 순수 함수.
 * 규칙 원본: TECH_SPEC "Sheets FR09--12"(analytics_metrics), "운영 게이트 및 집계 경계".
 * - 공식 기간은 KST [시작, 종료). 시작·종료는 KST 자정이어야 한다(일 단위 조회).
 * - 전일 완료일까지(종료를 넘지 않게) 날짜마다 "시작일~그날" 기간 전체 고유 수를 따로 조회한다(일별 합산 금지).
 * - 한 번이라도 실패하면 새 결과를 버리고 이전 성공 snapshot을 그대로 둔다.
 */

var METRIC_HEADERS = [
  'source',
  'period_start_kst',
  'period_end_kst',
  'cutoff_kst',
  'metric',
  'segment',
  'value',
  'updated_at_kst',
  'status',
]

/**
 * 조회 계획을 만든다.
 * @param {{ experimentStart: number|null, experimentEnd: number|null }} config 설정
 * @param {number} now 지금(epoch 밀리초)
 * @returns {{ ok: boolean, reason?: string, startDate?: string, cutoffs?: { date: string, cutoff: number }[] }}
 *   cutoffs의 date는 그날까지 포함하는 마지막 날짜(YYYYMMDD), cutoff는 그다음 날 KST 0시(집계 경계)
 */
function planMetricQueries(config, now) {
  var start = config.experimentStart
  var end = config.experimentEnd
  if (start === null || end === null) return { ok: false, reason: '실험 기간 미설정' }
  if ((start + KST_OFFSET_MS) % DAY_MS !== 0 || (end + KST_OFFSET_MS) % DAY_MS !== 0) {
    return { ok: false, reason: '실험 시작·종료는 KST 0시여야 합니다' }
  }
  var todayStart = Math.floor((now + KST_OFFSET_MS) / DAY_MS) * DAY_MS - KST_OFFSET_MS
  var lastCutoff = Math.min(todayStart, end)
  var cutoffs = []
  for (var cutoff = start + DAY_MS; cutoff <= lastCutoff; cutoff += DAY_MS) {
    cutoffs.push({ date: formatKstCompactDate(cutoff - DAY_MS), cutoff: cutoff })
  }
  if (cutoffs.length === 0) return { ok: false, reason: '아직 완료된 실험 날짜가 없습니다' }
  return { ok: true, startDate: formatKstCompactDate(start), cutoffs: cutoffs }
}

/**
 * 마지막 cutoff에서 조회할 지표 목록. 날짜별 누적은 visitors만 조회한다.
 * metric: 행에 적을 지표 이름, event: Amplitude 이벤트, m: uniques(고유 사용자)/totals(총수), groupBy: 이벤트 속성
 */
var LATEST_METRIC_QUERIES = [
  {
    metric: 'visitors',
    event: 'page_view',
    m: 'uniques',
    groupBy: ['first_utm_source', 'first_utm_medium'],
  },
  { metric: 'visitors', event: 'page_view', m: 'uniques', groupBy: ['first_utm_content'] },
  { metric: 'cta_click_users', event: 'cta_click', m: 'uniques', groupBy: [] },
  { metric: 'cta_click_total', event: 'cta_click', m: 'totals', groupBy: ['cta_source'] },
  { metric: 'form_view_users', event: 'signup_form_view', m: 'uniques', groupBy: [] },
  { metric: 'signup_success_users', event: 'signup_success', m: 'uniques', groupBy: [] },
]

/**
 * Amplitude Event Segmentation 요청 query를 만든다. 기간 전체 값은 응답의 seriesCollapsed(고유 수는 중복 제거)를 쓴다.
 * @param {string} event 이벤트 이름
 * @param {string} m uniques 또는 totals
 * @param {string[]} groupBy 이벤트 속성 이름(최대 2개)
 * @param {string} startDate YYYYMMDD
 * @param {string} endDate YYYYMMDD(포함)
 * @returns {string} "e=...&m=..." 형태
 */
function buildSegmentationQuery(event, m, groupBy, startDate, endDate) {
  var definition = { event_type: event }
  if (groupBy.length > 0) {
    definition.group_by = groupBy.map(function (name) {
      return { type: 'event', value: name }
    })
  }
  return [
    'e=' + encodeURIComponent(JSON.stringify(definition)),
    'm=' + m,
    'start=' + startDate,
    'end=' + endDate,
    'i=1',
  ].join('&')
}

/**
 * Amplitude 응답을 [segment, value] 목록으로 바꾼다. 그룹이 없으면 segment는 all이다.
 * 그룹 이름 여러 개는 "/"로 잇는다(예: instagram/paid_social). 값이 없는 그룹(none)은 unknown으로 본다.
 * @param {{ data?: { seriesCollapsed?: { value: number }[][], seriesLabels?: unknown[] } }} response 응답 JSON
 * @param {boolean} grouped 그룹을 나눴는지
 * @returns {[string, number][]}
 */
function parseSegmentationResponse(response, grouped) {
  var data = response && response.data
  if (!data || !Array.isArray(data.seriesCollapsed)) throw new Error('응답 형식이 예상과 다릅니다')
  if (!grouped && data.seriesCollapsed.length === 0) return [['all', 0]]
  return data.seriesCollapsed.map(function (series, position) {
    var value = series && series[0] ? Number(series[0].value) : 0
    if (!grouped) return ['all', value]
    var label = data.seriesLabels ? data.seriesLabels[position] : ''
    // 실제 응답(2026-12-10 확인): [0, "instagram; paid_social"]처럼 그룹 값을 "; "로 이은 한 문자열이다.
    var parts = (Array.isArray(label) ? label.slice(1) : [label])
      .map(function (part) {
        return String(part == null ? '' : part).split('; ')
      })
      .reduce(function (all, items) {
        return all.concat(items)
      }, [])
    var segment = parts
      .map(function (part) {
        var text = String(part == null ? '' : part).trim()
        return text === '' || text === '(none)' ? 'unknown' : text
      })
      .join('/')
    return [segment, value]
  })
}

/**
 * Amplitude 응답을 해석한다. 프로젝트에 한 번도 들어온 적 없는 이벤트(400, event_type_not_found)는 0건으로 본다
 * (예: 실험 초반 아직 제출이 없을 때). 그 밖의 200이 아닌 응답은 실패다.
 * @param {number} code HTTP 상태 코드
 * @param {unknown} body 응답 JSON(해석 실패면 null)
 * @returns {unknown} parseSegmentationResponse가 읽을 수 있는 응답
 */
function interpretAmplitudeResponse(code, body) {
  if (code === 200) return body
  var reason = body && body.error && body.error.metadata && body.error.metadata.reason
  if (code === 400 && reason === 'event_type_not_found') {
    return { data: { seriesCollapsed: [], seriesLabels: [] } }
  }
  throw new Error('Amplitude 응답 ' + code + (reason ? ' (' + reason + ')' : ''))
}

/**
 * 조회를 모두 실행해 새 snapshot 행을 만든다. 하나라도 실패하면 예외를 던진다(이전 snapshot 보존은 호출한 쪽).
 * @param {ReturnType<typeof planMetricQueries>} plan 조회 계획
 * @param {{ experimentStart: number, experimentEnd: number, officialSource: string }} config 설정
 * @param {(query: string) => unknown} fetchSegmentation query를 받아 응답 JSON을 돌려주는 함수
 * @param {number} now 지금
 * @returns {unknown[][]} METRIC_HEADERS 순서의 행
 */
function collectMetrics(plan, config, fetchSegmentation, now) {
  var base = [
    config.officialSource,
    formatKst(config.experimentStart),
    formatKst(config.experimentEnd),
  ]
  var updatedAt = formatKst(now)
  var rows = []
  var push = function (cutoff, metric, segment, value) {
    rows.push(base.concat([formatKst(cutoff), metric, segment, value, updatedAt, 'ok']))
  }
  plan.cutoffs.forEach(function (day) {
    var query = buildSegmentationQuery('page_view', 'uniques', [], plan.startDate, day.date)
    parseSegmentationResponse(fetchSegmentation(query), false).forEach(function (pair) {
      push(day.cutoff, 'visitors', pair[0], pair[1])
    })
  })
  var latest = plan.cutoffs[plan.cutoffs.length - 1]
  LATEST_METRIC_QUERIES.forEach(function (spec) {
    var query = buildSegmentationQuery(
      spec.event,
      spec.m,
      spec.groupBy,
      plan.startDate,
      latest.date,
    )
    var label = spec.groupBy.length > 0 ? spec.metric + ':' + spec.groupBy.join('/') : spec.metric
    parseSegmentationResponse(fetchSegmentation(query), spec.groupBy.length > 0).forEach(
      function (pair) {
        push(latest.cutoff, label, pair[0], pair[1])
      },
    )
  })
  return rows
}
