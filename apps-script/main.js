/**
 * 시트 메뉴·자동 실행·외부 API 호출(Apps Script 전용). 계산은 signups.js, metrics.js, dashboard.js의 순수 함수가 한다.
 * 설치 방법은 apps-script/README.md.
 *
 * Script Properties(비밀값, 저장소에 넣지 않음): AMPLITUDE_API_KEY, AMPLITUDE_SECRET_KEY
 */

var SHEET_NAMES = {
  config: 'config',
  validSignups: 'valid_signups',
  metrics: 'analytics_metrics',
  adSpend: 'ad_spend',
  dashboard: 'dashboard',
  finalResults: 'final_experiment_results',
}
var AMPLITUDE_SEGMENTATION_URL = 'https://amplitude.com/api/2/events/segmentation'

/** 시트를 열면 메뉴를 붙인다. */
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('둥지뻐꾹')
    .addItem('전체 새로고침', 'refreshAll')
    .addItem('신청 정제만 새로고침', 'refreshSignupsAndDashboard')
    .addItem('검토한 익명 실험 KPI 확정', 'finalizeExperimentResults')
    .addSeparator()
    .addItem('처음 설치: 탭·자동 실행 만들기', 'setupSheets')
    .addToUi()
}

/**
 * 이름으로 탭을 찾고 없으면 만든다.
 * @param {string} name 탭 이름
 * @returns {GoogleAppsScript.Spreadsheet.Sheet}
 */
function getOrCreateSheet(name) {
  var spreadsheet = SpreadsheetApp.getActiveSpreadsheet()
  return spreadsheet.getSheetByName(name) || spreadsheet.insertSheet(name)
}

/**
 * 탭 내용을 통째로 바꾼다. 모든 칸을 일반 텍스트로 두어 전화번호 앞 0과 수식 모양 입력을 보존한다.
 * @param {GoogleAppsScript.Spreadsheet.Sheet} sheet 탭
 * @param {unknown[][]} rows 제목 행을 포함한 내용
 * @param {boolean} asText 일반 텍스트 형식으로 쓸지
 */
function writeTable(sheet, rows, asText) {
  sheet.clearContents()
  if (rows.length === 0) return
  var range = sheet.getRange(1, 1, rows.length, rows[0].length)
  if (asText) range.setNumberFormat('@')
  range.setValues(
    rows.map(function (row) {
      return row.map(toSafeCell)
    }),
  )
  sheet.setFrozenRows(1)
}

/** 설정을 읽는다. config 탭이 없으면 기본값으로 만든다. */
function readConfig() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.config)
  if (!sheet) {
    sheet = getOrCreateSheet(SHEET_NAMES.config)
    writeTable(sheet, DEFAULT_CONFIG_ROWS, true)
  }
  return parseConfig(sheet.getDataRange().getDisplayValues())
}

/** 처음 한 번: 탭을 만들고 자동 실행(매시간 신청 정제, 매일 9시 전체)을 설치한다. */
function setupSheets() {
  readConfig()
  var adSpend = getOrCreateSheet(SHEET_NAMES.adSpend)
  if (adSpend.getLastRow() === 0) writeTable(adSpend, [AD_SPEND_HEADERS], false)
  getOrCreateSheet(SHEET_NAMES.validSignups)
  getOrCreateSheet(SHEET_NAMES.metrics)
  getOrCreateSheet(SHEET_NAMES.dashboard)

  ScriptApp.getProjectTriggers().forEach(function (trigger) {
    var handler = trigger.getHandlerFunction()
    if (handler === 'refreshAll' || handler === 'refreshSignupsAndDashboard') {
      ScriptApp.deleteTrigger(trigger)
    }
  })
  ScriptApp.newTrigger('refreshSignupsAndDashboard').timeBased().everyHours(1).create()
  ScriptApp.newTrigger('refreshAll')
    .timeBased()
    .atHour(9)
    .everyDays(1)
    .inTimezone('Asia/Seoul')
    .create()
}

/** 원본 탭을 정제해 valid_signups를 다시 쓴다. 필요한 열이 없으면 멈추고 알린다. */
function refreshSignups() {
  var config = readConfig()
  var raw = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(config.rawSheetName)
  if (!raw) throw new Error('원본 탭을 찾을 수 없습니다: ' + config.rawSheetName)
  var result = cleanSignups(raw.getDataRange().getDisplayValues(), config)
  if (result.missingColumns.length > 0) {
    throw new Error('원본 탭에 필요한 열이 없습니다: ' + result.missingColumns.join(', '))
  }
  writeTable(
    getOrCreateSheet(SHEET_NAMES.validSignups),
    [VALID_SIGNUP_HEADERS].concat(result.rows),
    true,
  )
}

/**
 * Amplitude Event Segmentation API를 부른다. 키는 Script Properties에서만 읽고 기록하지 않는다.
 * @param {string} query buildSegmentationQuery 결과
 * @returns {unknown}
 */
function fetchAmplitudeSegmentation(query) {
  var properties = PropertiesService.getScriptProperties()
  var apiKey = properties.getProperty('AMPLITUDE_API_KEY')
  var secretKey = properties.getProperty('AMPLITUDE_SECRET_KEY')
  if (!apiKey || !secretKey) throw new Error('Script Properties에 Amplitude 키가 없습니다')
  var response = UrlFetchApp.fetch(AMPLITUDE_SEGMENTATION_URL + '?' + query, {
    headers: { Authorization: 'Basic ' + Utilities.base64Encode(apiKey + ':' + secretKey) },
    muteHttpExceptions: true,
  })
  return interpretAmplitudeResponse(
    response.getResponseCode(),
    parseJsonOrNull(response.getContentText()),
  )
}

/**
 * 분석 집계를 새로 받는다. 실패하면 analytics_metrics(이전 성공 snapshot)를 그대로 두고 오류 시각·내용만 남긴다.
 */
function refreshMetrics() {
  var config = readConfig()
  var properties = PropertiesService.getScriptProperties()
  var now = Date.now()
  try {
    if (config.officialSource !== 'amplitude') {
      throw new Error('지원하지 않는 official_source: ' + config.officialSource)
    }
    var plan = planMetricQueries(config, now)
    if (!plan.ok) {
      properties.setProperty('METRICS_LAST_ERROR', formatKst(now) + ' ' + plan.reason)
      return
    }
    var rows = collectMetrics(plan, config, fetchAmplitudeSegmentation, now)
    writeTable(getOrCreateSheet(SHEET_NAMES.metrics), [METRIC_HEADERS].concat(rows), true)
    properties.setProperty('METRICS_LAST_SUCCESS', formatKst(now))
    properties.deleteProperty('METRICS_LAST_ERROR')
  } catch (error) {
    properties.setProperty(
      'METRICS_LAST_ERROR',
      formatKst(now) + ' ' + (error && error.message ? error.message : String(error)),
    )
  }
}

/** ad_spend 값을 읽는다. 날짜 칸이 날짜 형식이어도 KST 날짜 문자열로 바꾼다. */
function readAdSpendRows() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.adSpend)
  if (!sheet || sheet.getLastRow() < 2) return []
  return sheet
    .getDataRange()
    .getValues()
    .slice(1)
    .map(function (row) {
      var date =
        row[0] instanceof Date
          ? Utilities.formatDate(row[0], 'Asia/Seoul', 'yyyy-MM-dd')
          : String(row[0])
      return [date, String(row[1]), String(row[2]), String(row[3]), Number(row[4])]
    })
}

/** dashboard 탭을 다시 쓴다. */
function refreshDashboard() {
  var config = readConfig()
  var spreadsheet = SpreadsheetApp.getActiveSpreadsheet()
  var readBody = function (name) {
    var sheet = spreadsheet.getSheetByName(name)
    return sheet && sheet.getLastRow() > 1 ? sheet.getDataRange().getDisplayValues().slice(1) : []
  }
  var properties = PropertiesService.getScriptProperties()
  var rows = buildDashboard(
    readBody(SHEET_NAMES.validSignups),
    readBody(SHEET_NAMES.metrics),
    readAdSpendRows(),
    config,
    {
      lastSuccessKst: properties.getProperty('METRICS_LAST_SUCCESS') || '',
      lastError: properties.getProperty('METRICS_LAST_ERROR') || '',
    },
  )
  var dashboard = getOrCreateSheet(SHEET_NAMES.dashboard)
  var cutoffIndex = rows.findIndex(function (row) {
    return row[0] === '기준 시각(KST, 미포함)'
  })
  if (cutoffIndex >= 0) dashboard.getRange(cutoffIndex + 1, 2).setNumberFormat('@')
  writeTable(dashboard, rows, false)
}

/** 검토한 종료 시점의 KPI만 값으로 보존한다. 자동 갱신은 이 탭에 쓰지 않는다. */
function finalizeExperimentResults() {
  withLock(function () {
    var spreadsheet = SpreadsheetApp.getActiveSpreadsheet()
    var existing = spreadsheet.getSheetByName(SHEET_NAMES.finalResults)
    if (existing && existing.getLastRow() > 0) throw new Error('이미 확정한 실험 KPI가 있습니다')

    var config = readConfig()
    var dashboard = spreadsheet.getSheetByName(SHEET_NAMES.dashboard)
    if (!dashboard) throw new Error('검토할 대시보드가 없습니다')

    var rows = buildFinalExperimentResults(dashboard.getDataRange().getValues(), config, Date.now())
    var destination = existing || spreadsheet.insertSheet(SHEET_NAMES.finalResults)
    destination.getRange(1, 1, rows.length, rows[0].length).setValues(rows)
  })
}

/** 동시에 두 번 돌지 않게 잠그고 실행한다. */
function withLock(task) {
  var lock = LockService.getScriptLock()
  if (!lock.tryLock(30 * 1000)) throw new Error('다른 새로고침이 실행 중입니다')
  try {
    task()
  } finally {
    lock.releaseLock()
  }
}

/** 매시간: 신청 정제와 대시보드 */
function refreshSignupsAndDashboard() {
  withLock(function () {
    refreshSignups()
    refreshDashboard()
  })
}

/** 매일 9시와 메뉴: 신청 정제, 분석 집계, 대시보드 */
function refreshAll() {
  withLock(function () {
    refreshSignups()
    refreshMetrics()
    refreshDashboard()
  })
}
