import { describe, expect, it, vi } from 'vitest'
import { FIRST_TOUCH_STORAGE_KEY, loadFirstTouch } from './firstTouch'
import { createTracker, type AnalyticsAdapter } from './tracker'
import type { EventProperties } from './types'
import { readFirstVisitChannel, readUtmFromSearch, unknownUtm } from './utm'
import { betaUtmAllowlist } from './utmAllowlist'

const props: EventProperties = {
  first_utm_source: 'unknown',
  first_utm_medium: 'unknown',
  first_utm_campaign: 'unknown',
  first_utm_content: 'unknown',
}

const instagram = '?utm_source=instagram&utm_medium=paid_social&utm_campaign=prelaunch'

/** 테스트용 메모리 저장소 */
function memoryStorage(initial: Record<string, string> = {}): Storage {
  const data = new Map(Object.entries(initial))
  return {
    get length() {
      return data.size
    },
    clear: () => data.clear(),
    getItem: (key) => data.get(key) ?? null,
    key: (index) => [...data.keys()][index] ?? null,
    removeItem: (key) => void data.delete(key),
    setItem: (key, value) => void data.set(key, value),
  }
}

describe('UTM 허용 목록 (T06, T06.a)', () => {
  it('등록된 조합은 그대로 쓴다', () => {
    expect(readUtmFromSearch(`${instagram}&utm_content=ad_image_a`, betaUtmAllowlist)).toEqual({
      source: 'instagram',
      medium: 'paid_social',
      campaign: 'prelaunch',
      content: 'ad_image_a',
    })
  })

  it('UTM이 없으면 unknown이다', () => {
    expect(readUtmFromSearch('', betaUtmAllowlist)).toEqual(unknownUtm)
  })

  it('미등록 조합, 전화번호가 든 값, 과도하게 긴 값은 unknown이고 원문을 돌려주지 않는다', () => {
    const cases = [
      '?utm_source=facebook&utm_medium=paid_social&utm_campaign=prelaunch',
      '?utm_source=01012345678&utm_medium=paid_social&utm_campaign=prelaunch',
      `?utm_source=${'a'.repeat(500)}&utm_medium=paid_social&utm_campaign=prelaunch`,
      '?utm_source=Instagram&utm_medium=paid_social&utm_campaign=prelaunch',
      '?utm_source=instagram&utm_medium=community&utm_campaign=prelaunch',
    ]
    for (const search of cases) {
      expect(readUtmFromSearch(search, betaUtmAllowlist)).toEqual(unknownUtm)
    }
  })

  it('채널은 맞지만 content가 미등록이면 content만 unknown이다', () => {
    expect(readUtmFromSearch(`${instagram}&utm_content=010-1234-5678`, betaUtmAllowlist)).toEqual({
      source: 'instagram',
      medium: 'paid_social',
      campaign: 'prelaunch',
      content: 'unknown',
    })
  })

  it('운영 홍보 조합을 구분한다', () => {
    expect(readUtmFromSearch(instagram, null)).toEqual({
      source: 'instagram',
      medium: 'paid_social',
      campaign: 'prelaunch',
      content: 'unknown',
    })
  })

  it('운영에서는 출처와 소재를 값의 형식이나 길이와 관계없이 보존한다', () => {
    expect(
      readUtmFromSearch(
        '?utm_source=new-channel&utm_medium=organic&utm_campaign=launch&utm_content=poster_02',
        null,
      ),
    ).toEqual({
      source: 'new-channel',
      medium: 'organic',
      campaign: 'launch',
      content: 'poster_02',
    })
    expect(
      readUtmFromSearch(
        '?utm_source=hello%40example.com&utm_medium=organic&utm_campaign=launch&utm_content=010-1234-5678',
        null,
      ),
    ).toEqual({
      source: 'hello@example.com',
      medium: 'organic',
      campaign: 'launch',
      content: '010-1234-5678',
    })
    expect(readUtmFromSearch(`?utm_source=${'a'.repeat(65)}`, null).source).toBe('a'.repeat(65))
    expect(readUtmFromSearch('?utm_source=', null).source).toBe('')
  })

  it('운영 최초 유입은 입력값 그대로 저장하고 재방문 때도 유지한다', () => {
    const initial = readUtmFromSearch('?utm_source=new-channel&utm_content=poster_02', null)
    const storage = memoryStorage()
    expect(loadFirstTouch(initial, storage, null)).toEqual(initial)
    expect(loadFirstTouch(readUtmFromSearch('?utm_source=other', null), storage, null)).toEqual(
      initial,
    )
    const existing = memoryStorage({
      [FIRST_TOUCH_STORAGE_KEY]: JSON.stringify({ ...initial, content: 'hello@example.com' }),
    })
    expect(loadFirstTouch(initial, existing, null).content).toBe('hello@example.com')
  })

  it.each([
    ['instagram', 'organic_social'],
    ['daangn', 'paid_social'],
    ['daangn', 'community'],
    ['naver_blog', 'organic_content'],
    ['everytime', 'community'],
  ])('운영 채널 %s / %s를 허용한다', (source, medium) => {
    expect(
      readUtmFromSearch(`?utm_source=${source}&utm_medium=${medium}&utm_campaign=prelaunch`, null),
    ).toEqual({ source, medium, campaign: 'prelaunch', content: 'unknown' })
  })

  it('검색 주소의 검색어는 버리고 검색엔진만 분류한다', () => {
    expect(readFirstVisitChannel('', 'https://www.google.com/search?q=private', null)).toEqual({
      source: 'google',
      medium: 'organic_search',
      campaign: 'prelaunch',
      content: 'unknown',
    })
    expect(
      readFirstVisitChannel('', 'https://m.search.naver.com/search.naver?query=private', null)
        .source,
    ).toBe('naver')
    expect(
      readFirstVisitChannel('', 'https://www.google.com.evil.test/search?q=private', null),
    ).toEqual(unknownUtm)
    expect(readFirstVisitChannel('', 'https://www.google.com/', null)).toEqual(unknownUtm)
    expect(
      readFirstVisitChannel('?utm_source=invalid', 'https://www.google.com/search?q=private', null),
    ).toEqual({ ...unknownUtm, source: 'invalid' })
  })
})

describe('First Touch (T06, 데이터 fixture)', () => {
  it('Instagram으로 처음 온 뒤 Everytime으로 다시 와도 Instagram을 유지한다', () => {
    const storage = memoryStorage()
    const first = readUtmFromSearch(instagram, betaUtmAllowlist)
    expect(loadFirstTouch(first, storage, betaUtmAllowlist)).toEqual(first)

    const revisit = readUtmFromSearch(
      '?utm_source=everytime&utm_medium=community&utm_campaign=prelaunch',
      betaUtmAllowlist,
    )
    expect(loadFirstTouch(revisit, storage, betaUtmAllowlist)).toEqual(first)
  })

  it('처음 방문이 unknown이면 나중에 UTM을 갖고 와도 unknown을 유지한다', () => {
    const storage = memoryStorage()
    loadFirstTouch(unknownUtm, storage, betaUtmAllowlist)
    const revisit = readUtmFromSearch(instagram, betaUtmAllowlist)
    expect(loadFirstTouch(revisit, storage, betaUtmAllowlist)).toEqual(unknownUtm)
  })

  it('저장소를 쓸 수 없으면 이번 방문 값을 쓴다', () => {
    const blocked = memoryStorage()
    blocked.getItem = () => {
      throw new Error('blocked')
    }
    const current = readUtmFromSearch(instagram, betaUtmAllowlist)
    expect(loadFirstTouch(current, blocked, betaUtmAllowlist)).toEqual(current)
    expect(loadFirstTouch(current, null, betaUtmAllowlist)).toEqual(current)
  })

  it('저장값이 손상되거나 허용 목록에 없으면 unknown으로 보고 덮어쓰지 않는다', () => {
    const tampered = JSON.stringify({ ...unknownUtm, source: '01012345678' })
    for (const stored of ['{broken', tampered]) {
      const storage = memoryStorage({ [FIRST_TOUCH_STORAGE_KEY]: stored })
      const current = readUtmFromSearch(instagram, betaUtmAllowlist)
      expect(loadFirstTouch(current, storage, betaUtmAllowlist)).toEqual(unknownUtm)
      expect(storage.getItem(FIRST_TOUCH_STORAGE_KEY)).toBe(stored)
    }
  })
})

describe('이벤트 전송 (T07, T07.a, T07.b)', () => {
  it('page_view는 여러 번 불러도 1회다', () => {
    const adapter = { track: vi.fn() }
    const tracker = createTracker(() => [adapter])
    tracker.trackPageViewOnce(props)
    tracker.trackPageViewOnce(props)
    expect(adapter.track).toHaveBeenCalledTimes(1)
  })

  it('같은 제출의 신호가 두 번 오면 1회, 정상 제출 두 번은 2회 보낸다', () => {
    const adapter = { track: vi.fn() }
    const tracker = createTracker(() => [adapter])
    tracker.trackSignupSuccessOnce('submission-a', props)
    tracker.trackSignupSuccessOnce('submission-a', props)
    tracker.trackSignupSuccessOnce('submission-b', props)
    expect(adapter.track).toHaveBeenCalledTimes(2)
    // 제출 ID는 분석 도구로 보내지 않는다.
    expect(JSON.stringify(adapter.track.mock.calls)).not.toContain('submission-')
  })

  it('한 도구가 실패해도 다른 도구는 받고 호출한 쪽에 오류가 나지 않는다', () => {
    const broken: AnalyticsAdapter = {
      track: () => {
        throw new Error('sdk failed')
      },
    }
    const working = { track: vi.fn() }
    const tracker = createTracker(() => [broken, working])
    expect(() => tracker.track('cta_click', { ...props, cta_source: 'hero' })).not.toThrow()
    expect(working.track).toHaveBeenCalledWith('cta_click', { ...props, cta_source: 'hero' })
  })
})
