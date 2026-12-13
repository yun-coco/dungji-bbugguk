import { UTM_KEYS, type UtmValues } from './types'
import { resolveUtmValues, unknownUtm } from './utm'
import type { UtmChannel } from './utmAllowlist'

/** First Touch를 보관하는 Local Storage 키. 전화번호·폼 응답은 저장하지 않는다. */
export const FIRST_TOUCH_STORAGE_KEY = 'dungji_first_touch'

/**
 * 저장된 값이 허용 목록을 통과한 UTM 네 값인지 확인한다.
 * 손으로 바꾼 값이나 지금 허용 목록에 없는 값이면 null이다.
 * @param text 저장소에서 읽은 문자열
 * @param allowlist 허용 조합
 */
function parseStored(text: string, allowlist: readonly UtmChannel[]): UtmValues | null {
  try {
    const parsed: unknown = JSON.parse(text)
    if (typeof parsed !== 'object' || parsed === null) return null
    const record = parsed as Record<string, unknown>
    if (!UTM_KEYS.every((key) => typeof record[key] === 'string')) return null
    const stored = record as UtmValues
    const resolved = resolveUtmValues(stored, allowlist)
    return UTM_KEYS.every((key) => resolved[key] === stored[key]) ? resolved : null
  } catch {
    return null
  }
}

/**
 * 처음 방문했을 때의 UTM을 돌려준다. 처음이면 이번 방문 값을 저장하고, 이후 방문은 덮어쓰지 않는다.
 * 처음 방문에 UTM이 없었다면 unknown이 저장되고 그대로 유지된다.
 * 저장소를 쓸 수 없으면 이번 방문 값만 쓴다(브라우저를 바꾸거나 저장소를 지우면 새 방문으로 보이는 한계와 같다).
 * 저장된 값이 손상됐으면 덮어쓰지 않고 unknown으로 본다.
 * @param current 이번 방문에서 허용 목록을 통과한 UTM
 * @param storage Local Storage(없으면 null)
 * @param allowlist 허용 조합
 */
export function loadFirstTouch(
  current: UtmValues,
  storage: Storage | null,
  allowlist: readonly UtmChannel[],
): UtmValues {
  if (!storage) return current
  try {
    const text = storage.getItem(FIRST_TOUCH_STORAGE_KEY)
    if (text === null) {
      storage.setItem(FIRST_TOUCH_STORAGE_KEY, JSON.stringify(current))
      return current
    }
    return parseStored(text, allowlist) ?? { ...unknownUtm }
  } catch {
    return current
  }
}
