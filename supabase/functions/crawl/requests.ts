import { type Body, isUuid, requireOnly } from '../_shared/requests.ts'
import { ApiError } from '../_shared/responses.ts'

const datePattern = /^\d{4}-\d{2}-\d{2}$/
const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/
const regionCodePattern = /^(nation|\d{10})$/
const postIdPattern = /^\S{1,200}$/
const noticeTypes = ['regular', 'additional', 'rolling'] as const
const attachmentStates = ['none', 'read', 'unreadable'] as const
const errorTypes = ['connection', 'timeout', 'login_expired', 'structure_changed'] as const

type Evidence = { evidence: string | null }
type Schedule = Evidence & { date: string; time: string | null }

/** AI가 모집 글에서 읽은 값. 모르는 항목은 null이고, 채운 값마다 원문 문장을 함께 보낸다. */
export type Recruitment = {
  type: (typeof noticeTypes)[number]
  title: string
  applyStart: Schedule | null
  deadline: Schedule | null
  cost: (Evidence & { text: string }) | null
  enrollmentStatuses: (Evidence & { values: string[] }) | null
  facilityIds: string[]
  schools: (Evidence & { ids: string[] }) | null
  regions: (Evidence & { codes: string[] }) | null
  cancellation: Evidence | null
  /** 확신하지 못하는 항목의 이름 */
  uncertainFields: string[]
  attachment: (typeof attachmentStates)[number]
}

/** DB에 저장하고 지난 값과 비교하는 모양. DB의 get_notice_values와 같다. */
export type PostValues = {
  type: string
  title: string
  applyStartDate: string | null
  applyStartTime: string | null
  deadlineDate: string | null
  deadlineTime: string | null
  costText: string | null
  enrollmentStatuses: string[] | null
  facilityIds: string[]
  schoolIds: string[]
  regionCodes: string[] | null
  cancelled: boolean
}

export type Post = {
  externalPostId: string
  url: string
  postedDate: string | null
  updatesPostId: string | null
  recruitment: Recruitment | null
}

function reject(field: string): never {
  throw new ApiError('invalid_request', field)
}

/** 앞뒤 공백을 빼고 이어진 공백을 하나로 줄인다. 공백만 달라진 글을 변경으로 보지 않게 한다. */
function parseText(value: unknown, field: string, maxLength: number) {
  const text = typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : ''
  return text === '' || text.length > maxLength ? reject(field) : text
}

/** 실제로 있는 날짜인지 확인한다. */
function parseDate(value: unknown, field: string) {
  if (typeof value !== 'string' || !datePattern.test(value)) return reject(field)
  const date = new Date(`${value}T00:00:00Z`)
  return Number.isNaN(+date) || !date.toISOString().startsWith(value) ? reject(field) : value
}

function parseChoice<T extends string>(value: unknown, choices: readonly T[], field: string): T {
  return choices.find((choice) => choice === value) ?? reject(field)
}

/** 중복을 빼고 정렬한 목록. 순서만 달라진 글을 변경으로 보지 않게 한다. */
function parseList(value: unknown, field: string, isValid: (item: string) => boolean) {
  if (!Array.isArray(value) || value.length > 300) return reject(field)
  const items = value.map((item) =>
    typeof item === 'string' && isValid(item.trim()) ? item.trim() : reject(field),
  )
  return [...new Set(items)].sort()
}

/** 모르면 null로 보내는 묶음을 읽는다. 근거가 비어 있으면 거절하지 않고 운영자 확인으로 보낸다. */
function parseGroup<T>(
  value: unknown,
  field: string,
  keys: readonly string[],
  parse: (group: Body) => T,
): (T & Evidence) | null {
  if (value === null || value === undefined) return null
  if (typeof value !== 'object' || Array.isArray(value)) return reject(field)
  const group = value as Body
  requireOnly(group, [...keys, 'evidence'])
  const { evidence = null } = group
  const hasEvidence = typeof evidence === 'string' && evidence.trim() !== ''
  if (evidence !== null && typeof evidence !== 'string') return reject(`${field}.evidence`)
  return {
    ...parse(group),
    evidence: hasEvidence ? parseText(evidence, `${field}.evidence`, 2000) : null,
  }
}

function parseSchedule(value: unknown, field: string) {
  return parseGroup(value, field, ['date', 'time'], ({ date, time = null }) => ({
    date: parseDate(date, `${field}.date`),
    time:
      time === null || (typeof time === 'string' && timePattern.test(time))
        ? time
        : reject(`${field}.time`),
  }))
}

/** 비어 있는 목록은 모르는 것으로 보고 null로 보내게 한다. */
function parseFilledList(value: unknown, field: string, isValid: (item: string) => boolean) {
  const items = parseList(value, field, isValid)
  return items.length === 0 ? reject(field) : items
}

function parseRecruitment(value: unknown): Recruitment | null {
  if (value === null) return null
  if (typeof value !== 'object' || Array.isArray(value)) return reject('recruitment')
  const body = value as Body
  requireOnly(body, [
    'type',
    'title',
    'applyStart',
    'deadline',
    'cost',
    'enrollmentStatuses',
    'facilityIds',
    'schools',
    'regions',
    'cancellation',
    'uncertainFields',
    'attachment',
  ])
  return {
    type: parseChoice(body.type, noticeTypes, 'type'),
    title: parseText(body.title, 'title', 300),
    applyStart: parseSchedule(body.applyStart, 'applyStart'),
    deadline: parseSchedule(body.deadline, 'deadline'),
    cost: parseGroup(body.cost, 'cost', ['text'], ({ text }) => ({
      text: parseText(text, 'cost.text', 300),
    })),
    enrollmentStatuses: parseGroup(
      body.enrollmentStatuses,
      'enrollmentStatuses',
      ['values'],
      ({ values }) => ({
        values: parseFilledList(
          values,
          'enrollmentStatuses.values',
          (item) => item !== '' && item.length <= 50,
        ),
      }),
    ),
    facilityIds: parseFilledList(body.facilityIds, 'facilityIds', isUuid),
    schools: parseGroup(body.schools, 'schools', ['ids'], ({ ids }) => ({
      ids: parseFilledList(ids, 'schools.ids', isUuid),
    })),
    regions: parseGroup(body.regions, 'regions', ['codes'], ({ codes }) => ({
      codes: parseFilledList(codes, 'regions.codes', (code) => regionCodePattern.test(code)),
    })),
    cancellation: parseGroup(body.cancellation, 'cancellation', [], () => ({})),
    uncertainFields: parseList(body.uncertainFields, 'uncertainFields', (item) => item !== ''),
    attachment: parseChoice(body.attachment, attachmentStates, 'attachment'),
  }
}

/** 글 ID. 게시판마다 모양이 달라 공백 없는 글자면 받는다. */
function parsePostId(value: unknown, field: string) {
  return typeof value === 'string' && postIdPattern.test(value) ? value : reject(field)
}

/** 읽은 글 하나 */
export function parsePost(body: Body): Post {
  requireOnly(body, ['externalPostId', 'url', 'postedDate', 'updatesPostId', 'recruitment'])
  const { url, postedDate = null, updatesPostId = null } = body
  if (
    typeof url !== 'string' ||
    url.length > 2000 ||
    !/^https?:\/\//.test(url) ||
    !URL.canParse(url)
  ) {
    return reject('url')
  }
  return {
    externalPostId: parsePostId(body.externalPostId, 'externalPostId'),
    url,
    postedDate: postedDate === null ? null : parseDate(postedDate, 'postedDate'),
    updatesPostId: updatesPostId === null ? null : parsePostId(updatesPostId, 'updatesPostId'),
    recruitment:
      body.recruitment === undefined ? reject('recruitment') : parseRecruitment(body.recruitment),
  }
}

/** 비교하고 저장할 값만 남긴다. */
export function toPostValues(recruitment: Recruitment): PostValues {
  const { type, title, applyStart, deadline, cost, enrollmentStatuses } = recruitment
  return {
    type,
    title,
    applyStartDate: applyStart?.date ?? null,
    applyStartTime: applyStart?.time ?? null,
    deadlineDate: deadline?.date ?? null,
    deadlineTime: deadline?.time ?? null,
    costText: cost?.text ?? null,
    enrollmentStatuses: enrollmentStatuses?.values ?? null,
    facilityIds: recruitment.facilityIds,
    schoolIds: recruitment.schools?.ids ?? [],
    regionCodes: recruitment.regions?.codes ?? null,
    cancelled: recruitment.cancellation !== null,
  }
}

/** 항목마다 근거가 된 원문 문장 */
export function toEvidence(recruitment: Recruitment) {
  const { applyStart, deadline, cost, enrollmentStatuses, schools, regions, cancellation } =
    recruitment
  const groups = { applyStart, deadline, cost, enrollmentStatuses, schools, regions, cancellation }
  return Object.fromEntries(
    Object.entries(groups).flatMap(([name, group]) =>
      group?.evidence ? [[name, group.evidence]] : [],
    ),
  )
}

/** 게시판 하나를 읽은 결과. 실패하면 원인이 필요하다. */
export function parseResult(body: Body) {
  requireOnly(body, ['status', 'errorType', 'errorMessage'])
  const { errorType = null, errorMessage = null } = body
  const status = parseChoice(body.status, ['success', 'failed'] as const, 'status')
  if (status === 'success') {
    if (errorType !== null || errorMessage !== null) return reject('errorType')
    return { status, errorType, errorMessage }
  }
  return {
    status,
    errorType: parseChoice(errorType, errorTypes, 'errorType'),
    errorMessage: errorMessage === null ? null : parseText(errorMessage, 'errorMessage', 500),
  }
}

export function parseBoardId(value: string) {
  return isUuid(value) ? value : reject('boardId')
}

/** 주소의 회차 번호. 0은 1차, 1과 2는 재시도다. */
export function parseRound(value: string) {
  return /^[0-2]$/.test(value) ? Number(value) : reject('round')
}
