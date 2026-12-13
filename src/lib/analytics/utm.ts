import { UTM_KEYS, type UtmKey, type UtmValues } from './types'
import type { UtmChannel } from './utmAllowlist'

export const UNKNOWN = 'unknown'

/** 네 값이 모두 unknown인 UTM */
export const unknownUtm: UtmValues = {
  source: UNKNOWN,
  medium: UNKNOWN,
  campaign: UNKNOWN,
  content: UNKNOWN,
}

/** 운영 UTM은 각 값을 독립적으로 검사한다. 허용 형식 외 값과 전화번호 형태는 저장하지 않는다. */
function safeUtmValue(value: string | null | undefined): string {
  if (!value || !/^[A-Za-z0-9_.-]{1,64}$/.test(value)) return UNKNOWN
  if ((value.match(/\d/g) ?? []).length >= 9) return UNKNOWN
  return value
}

/**
 * 운영은 값별 형식을 검사하고, 테스트 환경은 가상 허용 목록을 쓴다.
 * 차단한 값은 unknown으로 바꾸며 다른 정상 값은 보존한다.
 * @param raw 주소나 저장소에서 읽은 값(없으면 null)
 * @param allowlist 테스트 허용 조합. null이면 운영 형식 검사
 */
export function resolveUtmValues(
  raw: Partial<Record<UtmKey, string | null>>,
  allowlist: readonly UtmChannel[] | null,
): UtmValues {
  if (allowlist === null) {
    return {
      source: safeUtmValue(raw.source),
      medium: safeUtmValue(raw.medium),
      campaign: safeUtmValue(raw.campaign),
      content: safeUtmValue(raw.content),
    }
  }
  const channel = allowlist.find(
    (item) =>
      item.source === raw.source && item.medium === raw.medium && item.campaign === raw.campaign,
  )
  if (!channel) return { ...unknownUtm }

  return {
    source: channel.source,
    medium: channel.medium,
    campaign: channel.campaign,
    content: channel.contents.find((content) => content === raw.content) ?? UNKNOWN,
  }
}

/**
 * 주소 query의 utm_* 값을 검사한다. 그 밖의 query는 읽지 않는다.
 * @param search location.search 문자열
 * @param allowlist 허용 조합
 */
export function readUtmFromSearch(
  search: string,
  allowlist: readonly UtmChannel[] | null,
): UtmValues {
  const params = new URLSearchParams(search)
  const raw: Partial<Record<UtmKey, string | null>> = {}
  for (const key of UTM_KEYS) raw[key] = params.get(`utm_${key}`)
  return resolveUtmValues(raw, allowlist)
}

/** UTM이 없는 방문에 한해 검색엔진의 고정된 검색 주소만 분류한다. 원본 주소와 검색어는 반환하지 않는다. */
export function readFirstVisitChannel(
  search: string,
  referrer: string,
  allowlist: readonly UtmChannel[] | null,
): UtmValues {
  const params = new URLSearchParams(search)
  if (UTM_KEYS.some((key) => params.has(`utm_${key}`))) return readUtmFromSearch(search, allowlist)

  try {
    const url = new URL(referrer)
    if (url.protocol !== 'https:') return { ...unknownUtm }
    const google =
      ['www.google.com', 'www.google.co.kr', 'google.com', 'google.co.kr'].includes(url.hostname) &&
      url.pathname === '/search'
    const naver = ['search.naver.com', 'm.search.naver.com'].includes(url.hostname)
    if (!google && !naver) return { ...unknownUtm }
    return resolveUtmValues(
      { source: google ? 'google' : 'naver', medium: 'organic_search', campaign: 'prelaunch' },
      allowlist,
    )
  } catch {
    return { ...unknownUtm }
  }
}
