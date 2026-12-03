import { Button } from '@/components/ui/button'
import { heroCopy } from '@/constants/landingCopy'

/**
 * 신청 버튼. 실제 신청 폼은 D17에서 연결한다.
 * @param props.className 버튼 배치 class
 */
export function SignupCta({ className }: { className?: string }) {
  return (
    <Button type="button" data-signup-cta className={className}>
      {heroCopy.cta}
    </Button>
  )
}
