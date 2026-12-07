/**
 * Phase 2 PoC 전용 UTM 도우미. 실제 allowlist·First Touch 저장은 D19에서 구현한다.
 */
export type UtmKey = 'source' | 'medium' | 'campaign' | 'content'

const UTM_KEYS: readonly UtmKey[] = ['source', 'medium', 'campaign', 'content']

const SAFE_UTM_PATTERN = /^[a-z0-9_]{1,50}$/

/**
 * 주소의 utm_* 값을 읽는다. 소문자·숫자·밑줄 50자 이하가 아니면 unknown으로 바꾼다.
 * @param search 주소의 query 문자열
 */
export function readUtmFromUrl(search: string): Record<UtmKey, string> {
  const params = new URLSearchParams(search)
  const result = {} as Record<UtmKey, string>
  for (const key of UTM_KEYS) {
    const value = params.get(`utm_${key}`) ?? ''
    result[key] = SAFE_UTM_PATTERN.test(value) ? value : 'unknown'
  }
  return result
}
