import Hero from './Hero'
import Problem from './Problem'

/**
 * 시안 A: 뻐꾸기시계 집에서 모집 소식이 도착한다.
 * @returns Hero와 Problem만 담은 시안 화면
 */
function Concept() {
  return (
    <main className="min-h-dvh">
      <Hero />
      <Problem />
    </main>
  )
}

export default Concept
