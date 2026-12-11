/**
 * 둥지뻐꾹 실험 시트 Apps Script 공통 도우미(D20·D21).
 * Apps Script는 모든 .js 파일을 한 전역 공간에서 실행한다. 이 파일의 함수는 시트·외부 서비스를 쓰지 않는 순수 함수다.
 * 원본 명세: docs/landing-page/TECH_SPEC.md "Sheets FR09--12".
 */

/** 한국 표준시와 UTC의 차이(밀리초). 한국은 일광 절약 시간이 없다. */
var KST_OFFSET_MS = 9 * 60 * 60 * 1000
var DAY_MS = 24 * 60 * 60 * 1000

/**
 * "YYYY-MM-DD H:MM[:SS]" 문자열을 주어진 시간대의 시각으로 읽어 epoch 밀리초로 돌려준다. 형식이 다르면 null.
 * @param {string} text 날짜·시각 문자열
 * @param {number} offsetMs 그 문자열이 쓰인 시간대의 UTC 차이(UTC는 0, KST는 KST_OFFSET_MS)
 * @returns {number|null}
 */
function parseDateTime(text, offsetMs) {
  var match = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?$/.exec(
    String(text).trim(),
  )
  if (!match) return null
  var ms = Date.UTC(
    Number(match[1]),
    Number(match[2]) - 1,
    Number(match[3]),
    Number(match[4] || 0),
    Number(match[5] || 0),
    Number(match[6] || 0),
  )
  return isNaN(ms) ? null : ms - offsetMs
}

/**
 * epoch 밀리초를 KST "YYYY-MM-DD HH:mm:ss"로 쓴다.
 * @param {number} ms epoch 밀리초
 * @returns {string}
 */
function formatKst(ms) {
  var date = new Date(ms + KST_OFFSET_MS)
  var pad = function (value) {
    return value < 10 ? '0' + value : String(value)
  }
  return (
    date.getUTCFullYear() +
    '-' +
    pad(date.getUTCMonth() + 1) +
    '-' +
    pad(date.getUTCDate()) +
    ' ' +
    pad(date.getUTCHours()) +
    ':' +
    pad(date.getUTCMinutes()) +
    ':' +
    pad(date.getUTCSeconds())
  )
}

/**
 * epoch 밀리초가 속한 KST 날짜를 "YYYYMMDD"로 쓴다(Amplitude API 날짜 형식).
 * @param {number} ms epoch 밀리초
 * @returns {string}
 */
function formatKstCompactDate(ms) {
  return formatKst(ms).slice(0, 10).replace(/-/g, '')
}

/**
 * KST 기준으로 달을 더한다. 더한 달에 같은 날이 없으면 그달 마지막 날로 맞춘다(예: 8월 31일 + 6개월 = 2월 말일).
 * @param {number} ms epoch 밀리초
 * @param {number} months 더할 달 수
 * @returns {number}
 */
function addKstMonths(ms, months) {
  var kst = new Date(ms + KST_OFFSET_MS)
  var year = kst.getUTCFullYear()
  var month = kst.getUTCMonth() + months
  var lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate()
  var day = Math.min(kst.getUTCDate(), lastDay)
  return (
    Date.UTC(
      year,
      month,
      day,
      kst.getUTCHours(),
      kst.getUTCMinutes(),
      kst.getUTCSeconds(),
      kst.getUTCMilliseconds(),
    ) - KST_OFFSET_MS
  )
}

/**
 * 시트에 쓸 문자열이 수식으로 실행되지 않게 한다. =, +, -, @로 시작하면 앞에 '를 붙인다(시트에는 원문 그대로 보인다).
 * @param {unknown} value 쓸 값
 * @returns {unknown}
 */
function toSafeCell(value) {
  if (typeof value !== 'string') return value
  return /^[=+\-@]/.test(value) ? "'" + value : value
}

/**
 * 체크박스 값이 체크됨인지 본다. 시트의 TRUE, true 문자열과 boolean을 받는다.
 * @param {unknown} value 셀 값
 * @returns {boolean}
 */
function isChecked(value) {
  return value === true || String(value).trim().toUpperCase() === 'TRUE'
}

/**
 * 비율을 계산한다. 분모가 0이거나 없으면 빈칸('')이다.
 * @param {number} numerator 분자
 * @param {number} denominator 분모
 * @returns {number|string}
 */
function safeRatio(numerator, denominator) {
  if (!denominator) return ''
  return numerator / denominator
}

/**
 * JSON 글을 읽는다. 읽을 수 없으면 null.
 * @param {string} text JSON 글
 * @returns {unknown}
 */
function parseJsonOrNull(text) {
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}
