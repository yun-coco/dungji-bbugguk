import { useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Lines } from '@/components/ui/lines'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { heroCopy, signupCopy } from '@/constants/landingCopy'
import { useSignup } from './signupContext'
import type { CtaSource } from './tally'

/**
 * 신청을 받지 않을 때의 버튼. 마우스를 올리거나 키보드로 가거나 누르면 툴팁으로 안내한다.
 * radix Tooltip은 누르면 닫히고 터치로는 열리지 않아서, 누를 때는 직접 연다.
 * @param props.className 버튼 배치 class
 */
function InactiveSignupCta({ className }: { className?: string }) {
  const [isOpen, setIsOpen] = useState(false)
  // 누르는 동안 radix가 보내는 닫기 요청은 무시한다(누르기가 끝나면 click에서 연다).
  const isPressingRef = useRef(false)

  return (
    <Tooltip
      open={isOpen}
      onOpenChange={(next) => {
        if (!next && isPressingRef.current) return
        setIsOpen(next)
      }}
    >
      <TooltipTrigger
        asChild
        onPointerDown={() => {
          isPressingRef.current = true
          document.addEventListener(
            'pointerup',
            () => {
              isPressingRef.current = false
            },
            { once: true },
          )
        }}
        onClick={(event) => {
          // radix의 click 닫기를 막는다. type="button"이라 다른 기본 동작은 없다.
          event.preventDefault()
          setIsOpen(true)
        }}
      >
        <Button type="button" data-signup-cta className={className}>
          {heroCopy.cta}
        </Button>
      </TooltipTrigger>
      <TooltipContent>
        <Lines lines={signupCopy.inactive} />
      </TooltipContent>
    </Tooltip>
  )
}

/**
 * 신청 버튼. 누르면 신청 팝업을 열고, 열지 못하면 화면 위 토스트로 안내한다(SignupProvider).
 * 신청을 받지 않는 운영 상태(폼 ID 없음)에서는 툴팁 안내만 보인다.
 * @param props.source 버튼 위치
 * @param props.className 버튼 배치 class
 */
export function SignupCta({ source, className }: { source: CtaSource; className?: string }) {
  const { isActive, openForm } = useSignup()
  if (!isActive) return <InactiveSignupCta className={className} />

  return (
    <Button
      type="button"
      data-signup-cta
      className={className}
      onClick={(event) => void openForm(source, event.currentTarget)}
    >
      {heroCopy.cta}
    </Button>
  )
}
