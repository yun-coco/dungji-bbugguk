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

/**
 * 받은 UTM 값을 허용 목록으로 거른다. 원문 값은 돌려주지 않는다.
 * source·medium·campaign 조합이 허용 목록에 없으면 네 값 모두 unknown이다.
 * 조합은 맞지만 content가 그 채널의 목록에 없으면 content만 unknown이다.
 * 대소문자·공백·길이를 고치지 않고 정확히 같은 값만 허용하므로, 미등록·과도하게 긴 값·전화번호 같은 값은 모두 unknown이 된다.
 * @param raw 주소나 저장소에서 읽은 값(없으면 null)
 * @param allowlist 허용 조합
 */
export function resolveUtmValues(
  raw: Partial<Record<UtmKey, string | null>>,
  allowlist: readonly UtmChannel[],
): UtmValues {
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
 * 주소 query의 utm_* 값을 허용 목록으로 거른다. 그 밖의 query는 읽지 않는다.
 * @param search location.search 문자열
 * @param allowlist 허용 조합
 */
export function readUtmFromSearch(search: string, allowlist: readonly UtmChannel[]): UtmValues {
  const params = new URLSearchParams(search)
  const raw: Partial<Record<UtmKey, string | null>> = {}
  for (const key of UTM_KEYS) raw[key] = params.get(`utm_${key}`)
  return resolveUtmValues(raw, allowlist)
}

/** UTM이 없는 방문에 한해 검색엔진의 고정된 검색 주소만 분류한다. 원본 주소와 검색어는 반환하지 않는다. */
export function readFirstVisitChannel(
  search: string,
  referrer: string,
  allowlist: readonly UtmChannel[],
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
