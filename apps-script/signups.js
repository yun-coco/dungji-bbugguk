/**
 * D20 신청 정제. Tally가 쌓은 원본 탭을 읽어 valid_signups 행을 만든다. 순수 함수.
 * 규칙 원본: TECH_SPEC "Sheets FR09--12"(valid_signups), "운영 게이트 및 집계 경계", "삭제 및 집계 보존".
 */

/**
 * 원본 탭의 열을 찾는 규칙. Tally 질문 제목이 바뀌면 여기만 고친다.
 * 체크박스는 "질문 제목 (선택지)" 열에 TRUE가 들어가므로 선택지 문구로 찾는다.
 */
var RAW_COLUMNS = {
  submissionId: { equals: 'Submission ID' },
  submittedAt: { equals: 'Submitted at' },
  university: { equals: '대학교' },
  otherUniversity: { equals: '대학교 이름' },
  academicStatus: { equals: '현재 어떤 상황인가요?' },
  homeRegion: { equals: '연고 지역' },
  phone: { equals: '전화번호' },
  privacyConsent: { contains: '(개인정보 수집 및 이용에 동의합니다.' },
  age14Confirmed: { contains: '(만 14세 이상입니다.' },
  firstUtmSource: { equals: 'first_utm_source' },
  firstUtmMedium: { equals: 'first_utm_medium' },
  firstUtmCampaign: { equals: 'first_utm_campaign' },
  firstUtmContent: { equals: 'first_utm_content' },
  ctaSource: { equals: 'cta_source' },
}

/** 학적 선택지(DESIGN_SPEC 신청 폼) */
var ACADEMIC_STATUSES = ['재학중', '입학예정', '복학예정', '편입예정', '졸업유예', '졸업']
var CTA_SOURCES = ['hero', 'sticky', 'bottom']
var OTHER_UNIVERSITY = '기타'

/** valid_signups 탭의 열 순서 */
var VALID_SIGNUP_HEADERS = [
  'submission_id',
  'submitted_at_kst',
  'university',
  'other_university',
  'academic_status',
  'home_region',
  'normalized_phone',
  'privacy_consent',
  'age_14_confirmed',
  'first_utm_source',
  'first_utm_medium',
  'first_utm_campaign',
  'first_utm_content',
  'cta_source',
  'normalized_university',
  'is_in_period',
  'is_phone_valid',
  'is_test',
  'is_valid_response',
  'is_unique_applicant',
  'is_unique_university_interest',
  'is_launch_target',
  'needs_review',
  'invalid_reason',
  'delete_due_kst',
]

/**
 * 원본 탭 제목 행에서 각 항목의 열 번호를 찾는다. 못 찾은 항목은 missing에 담는다.
 * @param {unknown[]} headerRow 제목 행
 * @returns {{ index: Object<string, number>, missing: string[] }}
 */
function mapRawColumns(headerRow) {
  var headers = headerRow.map(function (cell) {
    return String(cell == null ? '' : cell).trim()
  })
  var index = {}
  var missing = []
  Object.keys(RAW_COLUMNS).forEach(function (key) {
    var rule = RAW_COLUMNS[key]
    var found = headers.findIndex(function (header) {
      return rule.equals ? header === rule.equals : header.indexOf(rule.contains) !== -1
    })
    if (found === -1) missing.push(key)
    index[key] = found
  })
  return { index: index, missing: missing }
}

/**
 * 국가번호가 붙었거나 시트에서 선행 0이 빠진 휴대전화 번호를 010 형식으로 바꾼다.
 * @param {unknown} raw 원본 값
 * @returns {string} 바꾼 값(숫자만 남긴 결과)
 */
function normalizePhone(raw) {
  var digits = String(raw == null ? '' : raw).replace(/\D/g, '')
  if (/^8210\d{8}$/.test(digits)) return '0' + digits.slice(2)
  if (/^10\d{8}$/.test(digits)) return '0' + digits
  return digits
}

/**
 * 원본 한 행을 읽기 쉬운 객체로 바꾼다.
 * @param {unknown[]} row 원본 행(표시 값)
 * @param {Object<string, number>} index 열 번호
 */
function readRawRow(row, index) {
  var get = function (key) {
    var position = index[key]
    if (position === undefined || position < 0) return ''
    var value = row[position]
    return value == null ? '' : String(value).trim()
  }
  var utm = function (key) {
    return get(key) || 'unknown'
  }
  var ctaSource = get('ctaSource')
  return {
    submissionId: get('submissionId'),
    submittedAt: parseDateTime(get('submittedAt'), 0),
    university: get('university'),
    otherUniversity: get('otherUniversity'),
    academicStatus: get('academicStatus'),
    homeRegion: get('homeRegion'),
    phone: normalizePhone(get('phone')),
    privacyConsent: isChecked(get('privacyConsent')),
    age14Confirmed: isChecked(get('age14Confirmed')),
    firstUtmSource: utm('firstUtmSource'),
    firstUtmMedium: utm('firstUtmMedium'),
    firstUtmCampaign: utm('firstUtmCampaign'),
    firstUtmContent: utm('firstUtmContent'),
    ctaSource: CTA_SOURCES.indexOf(ctaSource) !== -1 ? ctaSource : 'unknown',
  }
}

/**
 * 정규 대학 이름을 정한다. 목록에서 고른 대학은 그대로, 기타는 별칭 설정으로만 바꾼다(임의 매핑 금지).
 * 별칭에 없으면 "기타(입력값)"으로 두고 수동 확인 대상으로 표시한다.
 * @param {{ university: string, otherUniversity: string }} signup 신청
 * @param {Object<string, string>} aliases 별칭(normalizeAliasKey 기준) → 정식 이름
 * @returns {{ name: string, needsReview: boolean }}
 */
function normalizeUniversity(signup, aliases) {
  if (signup.university !== OTHER_UNIVERSITY) return { name: signup.university, needsReview: false }
  var alias = aliases[normalizeAliasKey(signup.otherUniversity)]
  if (alias) return { name: alias, needsReview: false }
  return { name: OTHER_UNIVERSITY + '(' + signup.otherUniversity + ')', needsReview: true }
}

/**
 * 기본 유효성(기간과 무관)을 검사해 실패 이유 목록을 돌려준다.
 * @param {ReturnType<typeof readRawRow>} signup 신청
 * @returns {string[]}
 */
function findInvalidReasons(signup) {
  var reasons = []
  if (!signup.submissionId) reasons.push('missing_submission_id')
  if (signup.submittedAt === null) reasons.push('submitted_at_unreadable')
  if (!signup.university) reasons.push('missing_university')
  if (signup.university === OTHER_UNIVERSITY && !signup.otherUniversity) {
    reasons.push('missing_other_university')
  }
  if (ACADEMIC_STATUSES.indexOf(signup.academicStatus) === -1)
    reasons.push('invalid_academic_status')
  if (!/^010\d{8}$/.test(signup.phone)) reasons.push('invalid_phone')
  if (!signup.privacyConsent) reasons.push('no_privacy_consent')
  if (!signup.age14Confirmed) reasons.push('no_age_14_confirmation')
  return reasons
}

/**
 * 테스트 제외 대상인지 본다.
 * @param {ReturnType<typeof readRawRow>} signup 신청
 * @param {ReturnType<typeof parseConfig>} config 설정
 * @returns {boolean}
 */
function isTestSignup(signup, config) {
  return (
    config.testPhones.indexOf(signup.phone) !== -1 ||
    config.testSubmissionIds.indexOf(signup.submissionId) !== -1 ||
    config.testUtmSources.indexOf(signup.firstUtmSource) !== -1
  )
}

/**
 * 레코드별 삭제 예정 시각. 수집 후 6개월, 출시 안내 후 30일, 사업 포기 시각 중 먼저 오는 때(PRD 개인정보 보존).
 * 재신청은 이전 레코드의 기한을 바꾸지 않는다(행마다 따로 계산).
 * @param {number|null} submittedAt 제출 시각
 * @param {ReturnType<typeof parseConfig>} config 설정
 * @returns {number|null}
 */
function deleteDueAt(submittedAt, config) {
  if (submittedAt === null) return null
  var candidates = [addKstMonths(submittedAt, 6)]
  if (config.launchNoticeAt !== null) candidates.push(config.launchNoticeAt + 30 * DAY_MS)
  if (config.abandonAt !== null) candidates.push(config.abandonAt)
  return Math.min.apply(null, candidates)
}

/**
 * 원본 행들을 정제한다.
 * - is_in_period: 제출 시각이 [experiment_start, experiment_end) 안(기간 미설정이면 FALSE)
 * - is_valid_response: 기본 유효성 통과 + 테스트 아님(기간과 무관)
 * - is_unique_applicant: 기간 안 유효 응답 중 전화번호별 첫 1건(시각, 같으면 제출 ID 순)
 * - is_unique_university_interest: 기간 안 유효 응답 중 전화번호+정규 대학별 첫 1건
 * - is_launch_target: 기간과 무관하게 유효 응답 중 전화번호별 첫 1건(출시 안내 대상)
 * @param {unknown[][]} rawValues 원본 탭 표시 값(첫 행은 제목)
 * @param {ReturnType<typeof parseConfig>} config 설정
 * @returns {{ rows: unknown[][], missingColumns: string[] }} rows는 VALID_SIGNUP_HEADERS 순서, 원본 행 순서 유지
 */
function cleanSignups(rawValues, config) {
  if (rawValues.length === 0) return { rows: [], missingColumns: Object.keys(RAW_COLUMNS) }
  var mapping = mapRawColumns(rawValues[0])
  var signups = rawValues
    .slice(1)
    .filter(function (row) {
      return row.some(function (cell) {
        return String(cell == null ? '' : cell).trim() !== ''
      })
    })
    .map(function (row) {
      var signup = readRawRow(row, mapping.index)
      var university = normalizeUniversity(signup, config.universityAliases)
      var reasons = findInvalidReasons(signup)
      var isTest = isTestSignup(signup, config)
      var inPeriod =
        signup.submittedAt !== null &&
        config.experimentStart !== null &&
        config.experimentEnd !== null &&
        signup.submittedAt >= config.experimentStart &&
        signup.submittedAt < config.experimentEnd
      if (isTest) reasons.push('test')
      return {
        signup: signup,
        normalizedUniversity: university.name,
        needsReview: university.needsReview,
        isInPeriod: inPeriod,
        isPhoneValid: /^010\d{8}$/.test(signup.phone),
        isTest: isTest,
        isValid: reasons.length === 0,
        reasons: reasons,
        isUniqueApplicant: false,
        isUniqueInterest: false,
        isLaunchTarget: false,
      }
    })

  var ordered = signups
    .filter(function (item) {
      return item.isValid
    })
    .sort(function (a, b) {
      if (a.signup.submittedAt !== b.signup.submittedAt) {
        return a.signup.submittedAt - b.signup.submittedAt
      }
      if (a.signup.submissionId === b.signup.submissionId) return 0
      return a.signup.submissionId < b.signup.submissionId ? -1 : 1
    })
  var seenApplicants = {}
  var seenInterests = {}
  var seenLaunch = {}
  ordered.forEach(function (item) {
    var phone = item.signup.phone
    if (!seenLaunch[phone]) {
      seenLaunch[phone] = true
      item.isLaunchTarget = true
    }
    if (!item.isInPeriod) return
    if (!seenApplicants[phone]) {
      seenApplicants[phone] = true
      item.isUniqueApplicant = true
    }
    var interestKey = phone + '|' + item.normalizedUniversity
    if (!seenInterests[interestKey]) {
      seenInterests[interestKey] = true
      item.isUniqueInterest = true
    }
  })

  var rows = signups.map(function (item) {
    var signup = item.signup
    var due = deleteDueAt(signup.submittedAt, config)
    return [
      signup.submissionId,
      signup.submittedAt === null ? '' : formatKst(signup.submittedAt),
      signup.university,
      signup.otherUniversity,
      signup.academicStatus,
      signup.homeRegion,
      signup.phone,
      signup.privacyConsent,
      signup.age14Confirmed,
      signup.firstUtmSource,
      signup.firstUtmMedium,
      signup.firstUtmCampaign,
      signup.firstUtmContent,
      signup.ctaSource,
      item.normalizedUniversity,
      item.isInPeriod,
      item.isPhoneValid,
      item.isTest,
      item.isValid,
      item.isUniqueApplicant,
      item.isUniqueInterest,
      item.isLaunchTarget,
      item.needsReview,
      item.reasons.join(';'),
      due === null ? '' : formatKst(due),
    ]
  })
  return { rows: rows, missingColumns: mapping.missing }
}
