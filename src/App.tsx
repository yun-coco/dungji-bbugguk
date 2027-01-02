import { Footer } from '@/components/layout/Footer'
import { StickyCTA } from '@/components/layout/StickyCTA'
import { TopBar } from '@/components/layout/TopBar'
import { Toaster } from '@/components/ui/sonner'
import { SignupProvider } from '@/features/signup/SignupProvider'
import { Coverage } from '@/sections/Coverage'
import { CTA } from '@/sections/CTA'
import { Features } from '@/sections/Features'
import { Hero } from '@/sections/Hero'
import { Problem } from '@/sections/Problem'
import { Solution } from '@/sections/Solution'

/** 랜딩 페이지 최상위 컴포넌트. 구역 순서는 DESIGN_SPEC을 따른다. */
function App() {
  return (
    <SignupProvider>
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
      <Toaster />
    </SignupProvider>
  )
}

export default App
