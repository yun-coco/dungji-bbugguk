/**
 * 시드 고정 난수. 새로고침해도 찢긴 모양이 같게 유지된다.
 * @param seed 정수 시드
 * @returns 0 이상 1 미만 값을 차례로 돌려주는 함수
 */
function createRandom(seed: number) {
  let state = seed % 2147483647 || 1

  return () => {
    state = (state * 48271) % 2147483647
    return state / 2147483647
  }
}

/**
 * 네 변이 손으로 찢긴 종이처럼 보이는 clip-path polygon을 만든다.
 * @param seed 모양을 정하는 시드
 * @param depth 가장 깊게 파이는 정도(px)
 * @returns CSS `polygon(...)` 문자열
 */
export function tornEdge(seed: number, depth = 6) {
  const random = createRandom(seed)
  const steps = 28
  const bite = () => (random() * depth).toFixed(1)
  const at = (index: number) => ((index / steps) * 100).toFixed(2)
  const indexes = Array.from({ length: steps }, (_, index) => index)

  const points = [
    ...indexes.map((i) => `${at(i)}% ${bite()}px`),
    ...indexes.map((i) => `calc(100% - ${bite()}px) ${at(i)}%`),
    ...indexes.map((i) => `${at(steps - i)}% calc(100% - ${bite()}px)`),
    ...indexes.map((i) => `${bite()}px ${at(steps - i)}%`),
  ]

  return `polygon(${points.join(', ')})`
}

/**
 * 윗변만 찢기고 아랫변은 반듯한 polygon. 색 띠의 윗머리에 쓴다.
 * @param seed 모양을 정하는 시드
 * @param depth 가장 깊게 파이는 정도(px)
 * @returns CSS `polygon(...)` 문자열
 */
export function tornTop(seed: number, depth = 8) {
  const random = createRandom(seed)
  const steps = 90
  const top = Array.from(
    { length: steps + 1 },
    (_, index) => `${((index / steps) * 100).toFixed(2)}% ${(random() * depth).toFixed(1)}px`,
  )

  return `polygon(${[...top, '100% 100%', '0% 100%'].join(', ')})`
}
