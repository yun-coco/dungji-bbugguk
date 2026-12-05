import { Footer } from '@/components/layout/Footer'
import { StickyCTA } from '@/components/layout/StickyCTA'
import { TopBar } from '@/components/layout/TopBar'
import { Coverage } from '@/sections/Coverage'
import { CTA } from '@/sections/CTA'
import { Features } from '@/sections/Features'
import { Hero } from '@/sections/Hero'
import { Problem } from '@/sections/Problem'
import { Solution } from '@/sections/Solution'

/** 랜딩 페이지 최상위 컴포넌트. 구역 순서는 DESIGN_SPEC을 따른다. */
function App() {
  return (
    <>
      <TopBar />
      <main>
        <Hero />
        <Problem />
        <Solution />
        <Features />
        <Coverage />
        <CTA />
      </main>
      <Footer />
      <StickyCTA />
    </>
  )
}

export default App
