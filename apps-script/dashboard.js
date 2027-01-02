/**
 * D21 실험 대시보드. valid_signups, analytics_metrics, ad_spend 값으로 dashboard 탭 내용을 만든다. 순수 함수.
 * 규칙 원본: TECH_SPEC "대시보드" 문단.
 * - 공식 KPI는 analytics_metrics의 마지막 cutoff와 같은 시각까지의 신청만 센다.
 * - 분모가 0이면 빈칸, 비율이 100%를 넘으면 정합성 점검 표시.
 */

var AD_SPEND_HEADERS = ['date_kst', 'source', 'medium', 'content', 'amount_krw']

/** 검토한 대시보드에서 종료 cutoff의 전체 KPI만 추출한다. */
function buildFinalExperimentResults(dashboard, config, now) {
  if (config.errors.length || config.experimentStart === null || config.experimentEnd === null) {
    throw new Error('실험 기간과 설정을 먼저 확인하세요')
  }
  if (now < config.experimentEnd) throw new Error('실험이 끝난 뒤 확정할 수 있습니다')

  var values = function (label) {
    return dashboard.find(function (row) {
      return row[0] === label
    })
  }
  var cutoff = values('기준 시각(KST, 미포함)')
  var elapsed = values('진행일 / 14')
  var expectedDays = (config.experimentEnd - config.experimentStart) / DAY_MS
  if (
    !cutoff ||
    parseDateTime(cutoff[1], KST_OFFSET_MS) !== config.experimentEnd ||
    !elapsed ||
    elapsed[1] !== expectedDays
  ) {
    throw new Error('설정한 전체 실험 기간으로 대시보드를 갱신한 뒤 검토하세요')
  }
  if (values('설정 오류') || values('분석 집계 마지막 오류')) {
    throw new Error('대시보드의 설정 또는 집계 오류를 먼저 해결하세요')
  }

  var labels = ['순방문자', '유효 신청자', '추정 전환율', '광고비(원)', '진행일 / 14']
  var totals = labels.map(function (label) {
    var row = values(label)
    if (!row || ((label !== '추정 전환율' || row[1] !== '') && !Number.isFinite(row[1]))) {
      throw new Error('확정할 KPI 값이 없습니다: ' + label)
    }
    if (label === '추정 전환율' && row[2]) throw new Error('전환율 정합성 점검을 먼저 해결하세요')
    return [label, row[1]]
  })
  return [
    ['항목', '값'],
    ['실험 시작(KST)', formatKst(config.experimentStart)],
    ['실험 종료(KST, 미포함)', formatKst(config.experimentEnd)],
    ['확정 시각(KST)', formatKst(now)],
  ].concat(totals)
}

/**
 * 2차원 배열의 행 길이를 맞춘다(시트에 한 번에 쓰기 위해).
 * @param {unknown[][]} rows 행들
 * @returns {unknown[][]}
 */
function padRows(rows) {
  var width = rows.reduce(function (max, row) {
    return Math.max(max, row.length)
  }, 0)
  return rows.map(function (row) {
    var copy = row.slice()
    while (copy.length < width) copy.push('')
    return copy
  })
}

/**
 * 비율과 정합성 표시를 함께 만든다.
 * @param {number} numerator 분자
 * @param {number} denominator 분모
 * @returns {[number|string, string]}
 */
function ratioWithCheck(numerator, denominator) {
  var ratio = safeRatio(numerator, denominator)
  return [ratio, ratio !== '' && ratio > 1 ? '점검 필요(100% 초과)' : '']
}

/**
 * 키별로 개수를 센다.
 * @param {unknown[]} items 항목
 * @param {(item: unknown) => string} keyOf 키 계산
 * @returns {Object<string, number>}
 */
function countBy(items, keyOf) {
  return items.reduce(function (counts, item) {
    var key = keyOf(item)
    counts[key] = (counts[key] || 0) + 1
    return counts
  }, {})
}

/**
 * 대시보드 행을 만든다.
 * @param {unknown[][]} signupRows valid_signups 행(제목 제외, VALID_SIGNUP_HEADERS 순서)
 * @param {unknown[][]} metricRows analytics_metrics 행(제목 제외, METRIC_HEADERS 순서)
 * @param {unknown[][]} adSpendRows ad_spend 행(제목 제외, AD_SPEND_HEADERS 순서)
 * @param {ReturnType<typeof parseConfig>} config 설정
 * @param {{ lastSuccessKst: string, lastError: string }} status 집계 상태
 * @returns {unknown[][]}
 */
function buildDashboard(signupRows, metricRows, adSpendRows, config, status) {
  var col = function (name) {
    return VALID_SIGNUP_HEADERS.indexOf(name)
  }
  var metricCol = function (name) {
    return METRIC_HEADERS.indexOf(name)
  }
  var cutoffs = metricRows
    .map(function (row) {
      return parseDateTime(String(row[metricCol('cutoff_kst')]).slice(0, 16), KST_OFFSET_MS)
    })
    .filter(function (value) {
      return value !== null
    })
  var cutoff = cutoffs.length > 0 ? Math.max.apply(null, cutoffs) : null
  var metricAt = function (cutoffMs, metric, segment) {
    var found = metricRows.find(function (row) {
      return (
        parseDateTime(String(row[metricCol('cutoff_kst')]).slice(0, 16), KST_OFFSET_MS) ===
          cutoffMs &&
        row[metricCol('metric')] === metric &&
        row[metricCol('segment')] === segment
      )
    })
    return found ? Number(found[metricCol('value')]) : null
  }
  var metricSegments = function (cutoffMs, metric) {
    var result = {}
    metricRows.forEach(function (row) {
      if (
        parseDateTime(String(row[metricCol('cutoff_kst')]).slice(0, 16), KST_OFFSET_MS) ===
          cutoffMs &&
        row[metricCol('metric')] === metric
      ) {
        result[String(row[metricCol('segment')])] = Number(row[metricCol('value')])
      }
    })
    return result
  }
  var submittedBefore = function (row, limit) {
    var submitted = parseDateTime(String(row[col('submitted_at_kst')]), KST_OFFSET_MS)
    return submitted !== null && (limit === null || submitted < limit)
  }
  var applicantsBefore = function (limit) {
    return signupRows.filter(function (row) {
      return isChecked(row[col('is_unique_applicant')]) && submittedBefore(row, limit)
    })
  }
  var spendBefore = function (limit) {
    return adSpendRows.filter(function (row) {
      var date = parseDateTime(String(row[0]), KST_OFFSET_MS)
      return date !== null && (limit === null || date < limit) && Number(row[4]) > 0
    })
  }
  var sumSpend = function (rows, keyOf, key) {
    return rows.reduce(function (sum, row) {
      return keyOf === null || keyOf(row) === key ? sum + Number(row[4]) : sum
    }, 0)
  }

  var out = []
  out.push(['둥지뻐꾹 실험 대시보드'])
  if (config.errors.length > 0) out.push(['설정 오류', config.errors.join(' / ')])
  out.push(['분석 집계 마지막 성공', status.lastSuccessKst || '없음'])
  if (status.lastError) out.push(['분석 집계 마지막 오류', status.lastError])
  out.push([])

  out.push(['공식 KPI (같은 기준 시각)'])
  if (cutoff === null) {
    out.push(['기준 시각', '분석 집계가 아직 없습니다'])
  } else {
    var visitors = metricAt(cutoff, 'visitors', 'all') || 0
    var applicants = applicantsBefore(cutoff)
    var spend = sumSpend(spendBefore(cutoff), null, null)
    var rate = ratioWithCheck(applicants.length, visitors)
    var days = config.experimentStart === null ? '' : (cutoff - config.experimentStart) / DAY_MS
    out.push(['기준 시각(KST, 미포함)', formatKst(cutoff)])
    out.push(['순방문자', visitors, '목표 ' + config.targetVisitors])
    out.push(['유효 신청자', applicants.length])
    out.push(['추정 전환율', rate[0], rate[1], '목표 ' + config.targetRate])
    out.push(['광고비(원)', spend, '예산 ' + config.budgetKrw])
    out.push(['진행일 / 14', days])
  }
  out.push([])

  var inPeriodValid = signupRows.filter(function (row) {
    return isChecked(row[col('is_valid_response')]) && isChecked(row[col('is_in_period')])
  })
  var afterEnd = signupRows.filter(function (row) {
    var submitted = parseDateTime(String(row[col('submitted_at_kst')]), KST_OFFSET_MS)
    return (
      isChecked(row[col('is_valid_response')]) &&
      config.experimentEnd !== null &&
      submitted !== null &&
      submitted >= config.experimentEnd
    )
  })
  out.push(['실시간 신청 (공식 KPI 아님)'])
  out.push(['기간 안 유효 신청자(지금까지)', applicantsBefore(null).length])
  out.push(['기간 안 유효 응답 수(지금까지)', inPeriodValid.length])
  out.push(['종료 후 유효 응답 수(실험 제외)', afterEnd.length])
  out.push([])

  if (cutoff === null) return padRows(out)

  out.push(['일별 누적', '순방문자', '유효 신청자', '추정 전환율', '점검'])
  cutoffs
    .filter(function (value, position, all) {
      return all.indexOf(value) === position
    })
    .sort(function (a, b) {
      return a - b
    })
    .forEach(function (day) {
      var dayVisitors = metricAt(day, 'visitors', 'all')
      if (dayVisitors === null) return
      var dayApplicants = applicantsBefore(day).length
      var dayRate = ratioWithCheck(dayApplicants, dayVisitors)
      out.push([
        formatKst(day - DAY_MS).slice(0, 10),
        dayVisitors,
        dayApplicants,
        dayRate[0],
        dayRate[1],
      ])
    })
  out.push([])

  var interests = signupRows.filter(function (row) {
    return isChecked(row[col('is_unique_university_interest')]) && submittedBefore(row, cutoff)
  })
  var byUniversity = countBy(interests, function (row) {
    return String(row[col('normalized_university')])
  })
  out.push(['대학별 관심(건)', '관심 수'])
  Object.keys(byUniversity)
    .sort(function (a, b) {
      return byUniversity[b] - byUniversity[a] || (a < b ? -1 : 1)
    })
    .forEach(function (name) {
      out.push([name, byUniversity[name]])
    })
  out.push([])

  var applicants2 = applicantsBefore(cutoff)
  var byStatus = countBy(applicants2, function (row) {
    return String(row[col('academic_status')])
  })
  out.push(['학적별 신청자', '수', '비율'])
  ACADEMIC_STATUSES.forEach(function (name) {
    var count = byStatus[name] || 0
    out.push([name, count, safeRatio(count, applicants2.length)])
  })
  out.push([])

  var spendRows = spendBefore(cutoff)
  var channelSection = function (title, metric, applicantKey, spendKey) {
    var visitorsBySegment = metricSegments(cutoff, metric)
    var applicantsBySegment = countBy(applicants2, applicantKey)
    var segments = Object.keys(visitorsBySegment)
    Object.keys(applicantsBySegment).forEach(function (segment) {
      if (segments.indexOf(segment) === -1) segments.push(segment)
    })
    out.push([
      title,
      '순방문자',
      '유효 신청자',
      '추정 전환율',
      '점검',
      '광고비',
      'CPA',
      '방문 비용',
    ])
    segments.sort().forEach(function (segment) {
      var segmentVisitors = visitorsBySegment[segment] || 0
      var segmentApplicants = applicantsBySegment[segment] || 0
      var segmentRate = ratioWithCheck(segmentApplicants, segmentVisitors)
      var segmentSpend = sumSpend(spendRows, spendKey, segment)
      out.push([
        segment,
        segmentVisitors,
        segmentApplicants,
        segmentRate[0],
        segmentRate[1],
        segmentSpend || '',
        segmentSpend ? safeRatio(segmentSpend, segmentApplicants) : '',
        segmentSpend ? safeRatio(segmentSpend, segmentVisitors) : '',
      ])
    })
    out.push(['채널별 고유 수의 합은 전체와 다를 수 있습니다'])
    out.push([])
  }
  channelSection(
    '채널(source/medium)',
    'visitors:first_utm_source/first_utm_medium',
    function (row) {
      return row[col('first_utm_source')] + '/' + row[col('first_utm_medium')]
    },
    function (row) {
      return row[1] + '/' + row[2]
    },
  )
  channelSection(
    '크리에이티브(content)',
    'visitors:first_utm_content',
    function (row) {
      return String(row[col('first_utm_content')])
    },
    function (row) {
      return String(row[3])
    },
  )

  var visitorsAll = metricAt(cutoff, 'visitors', 'all') || 0
  var clickUsers = metricAt(cutoff, 'cta_click_users', 'all') || 0
  var formUsers = metricAt(cutoff, 'form_view_users', 'all') || 0
  var successUsers = metricAt(cutoff, 'signup_success_users', 'all') || 0
  var clicksBySource = metricSegments(cutoff, 'cta_click_total:cta_source')
  var totalClicks = Object.keys(clicksBySource).reduce(function (sum, key) {
    return sum + clicksBySource[key]
  }, 0)
  out.push(['행동(분석 도구 기준)', '값', '비율', '점검'])
  out.push(['CTA 전체 클릭', totalClicks])
  var clickRate = ratioWithCheck(clickUsers, visitorsAll)
  out.push(['CTA 고유 클릭자 / 클릭률', clickUsers, clickRate[0], clickRate[1]])
  Object.keys(clicksBySource)
    .sort()
    .forEach(function (source) {
      out.push(['CTA 클릭(' + source + ')', clicksBySource[source]])
    })
  var formRate = ratioWithCheck(formUsers, clickUsers)
  out.push(['폼 조회 고유 / 클릭 대비', formUsers, formRate[0], formRate[1]])
  var successRate = ratioWithCheck(successUsers, formUsers)
  out.push(['제출 고유 / 폼 조회 대비', successUsers, successRate[0], successRate[1]])
  out.push(['순차 퍼널은 Amplitude 화면에서 따로 확인합니다(이 비율은 순차 퍼널이 아님)'])
  return padRows(out)
}
