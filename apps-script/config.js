/**
 * 실험 설정(config 탭)을 읽는다. 순수 함수.
 * config 탭은 [항목, 값, 값2] 세 칸이다. 대학 별칭은 항목 university_alias, 값=신청자가 쓴 이름, 값2=정식 대학 이름.
 */

/** config 탭의 기본 내용. 처음 설치할 때 이대로 만든다. 값은 운영자가 채운다. */
var DEFAULT_CONFIG_ROWS = [
  ['항목', '값', '값2 / 설명'],
  ['experiment_start', '', '공식 실험 시작 KST "YYYY-MM-DD HH:mm" (포함)'],
  ['experiment_end', '', '공식 실험 종료 KST "YYYY-MM-DD HH:mm" (미포함, 보통 시작 + 14일)'],
  ['official_source', 'amplitude', '공식 방문자 집계 도구(실험 시작 후 바꾸지 않음)'],
  ['target_visitors', 100, '최소 순방문자'],
  ['target_rate', 0.2, '목표 추정 전환율'],
  ['budget_krw', 30000, '최대 광고비(원)'],
  ['raw_sheet_name', '시트1', 'Tally가 신청을 쌓는 탭 이름'],
  ['test_phones', '', '테스트로 뺄 전화번호(010…), 쉼표로 구분'],
  ['test_submission_ids', '', '테스트로 뺄 제출 ID, 쉼표로 구분'],
  ['test_utm_sources', '', '테스트로 뺄 first_utm_source 값, 쉼표로 구분'],
  ['launch_notice_at', '', '출시 안내를 보낸 KST 시각(보낸 뒤 30일 안에 삭제)'],
  ['abandon_at', '', '사업 포기를 정한 KST 시각(지체 없이 삭제)'],
  ['university_alias', '', '값: 신청자가 쓴 이름, 값2: 정식 대학 이름 (행을 더 추가)'],
]

/**
 * 쉼표로 나눈 목록을 만든다.
 * @param {unknown} value 셀 값
 * @returns {string[]}
 */
function splitList(value) {
  return String(value == null ? '' : value)
    .split(',')
    .map(function (item) {
      return item.trim()
    })
    .filter(function (item) {
      return item !== ''
    })
}

/**
 * 별칭 비교용으로 이름을 다듬는다(앞뒤·중간 공백 제거, 소문자).
 * @param {unknown} name 이름
 * @returns {string}
 */
function normalizeAliasKey(name) {
  return String(name == null ? '' : name)
    .replace(/\s+/g, '')
    .toLowerCase()
}

/**
 * config 탭의 값(2차원 배열)을 설정 객체로 바꾼다. 날짜 형식이 틀리면 errors에 적는다.
 * @param {unknown[][]} rows config 탭 값(첫 행은 제목)
 * @returns {{
 *   experimentStart: number|null, experimentEnd: number|null, officialSource: string,
 *   targetVisitors: number, targetRate: number, budgetKrw: number, rawSheetName: string,
 *   testPhones: string[], testSubmissionIds: string[], testUtmSources: string[],
 *   launchNoticeAt: number|null, abandonAt: number|null,
 *   universityAliases: Object<string, string>, errors: string[]
 * }}
 */
function parseConfig(rows) {
  var values = {}
  var aliases = {}
  var errors = []
  rows.slice(1).forEach(function (row) {
    var key = String(row[0] == null ? '' : row[0]).trim()
    if (key === 'university_alias') {
      if (String(row[1]).trim() && String(row[2]).trim()) {
        aliases[normalizeAliasKey(row[1])] = String(row[2]).trim()
      }
    } else if (key) {
      values[key] = row[1]
    }
  })

  var readTime = function (key) {
    var text = String(values[key] == null ? '' : values[key]).trim()
    if (!text) return null
    var ms = parseDateTime(text, KST_OFFSET_MS)
    if (ms === null) errors.push(key + ' 형식 오류: YYYY-MM-DD HH:mm 로 적어 주세요')
    return ms
  }
  var readNumber = function (key, fallback) {
    var number = Number(values[key])
    return values[key] === '' || values[key] == null || isNaN(number) ? fallback : number
  }

  var config = {
    experimentStart: readTime('experiment_start'),
    experimentEnd: readTime('experiment_end'),
    officialSource: String(values.official_source || 'amplitude').trim(),
    targetVisitors: readNumber('target_visitors', 100),
    targetRate: readNumber('target_rate', 0.2),
    budgetKrw: readNumber('budget_krw', 30000),
    rawSheetName: String(values.raw_sheet_name || '시트1').trim(),
    testPhones: splitList(values.test_phones),
    testSubmissionIds: splitList(values.test_submission_ids),
    testUtmSources: splitList(values.test_utm_sources),
    launchNoticeAt: readTime('launch_notice_at'),
    abandonAt: readTime('abandon_at'),
    universityAliases: aliases,
    errors: errors,
  }
  if (
    config.experimentStart !== null &&
    config.experimentEnd !== null &&
    config.experimentEnd <= config.experimentStart
  ) {
    errors.push('experiment_end는 experiment_start보다 뒤여야 합니다')
  }
  return config
}
