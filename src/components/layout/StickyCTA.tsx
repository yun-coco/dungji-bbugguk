import { useEffect, useState } from 'react'
import { Container } from '@/components/layout/Section'
import { SignupCta } from '@/features/signup/SignupCta'
import { useSignup } from '@/features/signup/signupContext'
import { cn } from '@/lib/utils'

/**
 * 본문의 신청 버튼(Hero·하단 CTA)이 하나도 화면에 없을 때만 true.
 * 처음 관찰 결과가 오기 전에는 false라서 고정 버튼이 깜빡 나타나지 않는다.
 */
function useSignupCtaOffscreen() {
  const [isOffscreen, setIsOffscreen] = useState(false)

  useEffect(() => {
    const targets = document.querySelectorAll('main [data-signup-cta]')
    if (!targets.length || !('IntersectionObserver' in window)) return

    const visible = new Set<Element>()
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target)
        else visible.delete(entry.target)
      }
      setIsOffscreen(visible.size === 0)
    })
    targets.forEach((target) => observer.observe(target))

    return () => observer.disconnect()
  }, [])

  return isOffscreen
}

/**
 * 화면 아래에 고정하는 신청 버튼. 768부터 고정 너비 버튼을 가운데 둔다.
 * 버튼 뒤(아래 60px)는 흰색이고 버튼보다 위에서부터 옅어지며, 비치는 곳은 아래 내용을 누를 수 있다.
 * 위아래 여백은 px라서 글자를 키워도 버튼만 커지고 가리는 자리는 덜 늘어난다.
 * 신청 폼이 열린 동안에는 숨고, 닫으면 가시성 조건에 따라 다시 나타난다.
 */
export function StickyCTA() {
  const isOffscreen = useSignupCtaOffscreen()
  const { isFormOpen } = useSignup()
  const isShown = isOffscreen && !isFormOpen

  return (
    <div
      // 숨을 때는 invisible이라 키보드와 화면 읽기에서도 빠진다. 사라지는 동안에는 보인다.
      className={cn(
        'pointer-events-none fixed inset-x-0 bottom-0 z-10 bg-fade-page ease-out motion-reduce:transition-none',
        // 나타날 때 250ms, 사라질 때 200ms. 나타날 때는 visibility를 바로 바꿔 focus를 받을 수 있게 한다.
        isShown
          ? 'visible translate-y-0 opacity-100 transition-[opacity,translate] duration-250'
          : 'invisible translate-y-4 opacity-0 transition-[opacity,translate,visibility] duration-200',
      )}
    >
      <Container className="flex flex-col-reverse items-center pt-[64px] pb-[12px]">
        <SignupCta source="sticky" className="pointer-events-auto w-full md:w-80" />
      </Container>
    </div>
  )
}
