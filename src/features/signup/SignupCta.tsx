import { Button } from '@/components/ui/button'
import { heroCopy } from '@/constants/landingCopy'
import { useSignup } from './signupContext'
import { SignupNotice } from './SignupNotice'
import type { CtaSource } from './tally'

/**
 * 신청 버튼. 누르면 신청 팝업을 열고, 열지 못하면 버튼 곁에 안내를 보여 준다.
 * @param props.source 버튼 위치
 * @param props.className 버튼 배치 class
 */
export function SignupCta({ source, className }: { source: CtaSource; className?: string }) {
  const { notice, openForm } = useSignup()
  const ownNotice = notice?.ctaSource === source ? notice : null

  return (
    <>
      <Button
        type="button"
        data-signup-cta
        className={className}
        onClick={(event) => void openForm(source, event.currentTarget)}
      >
        {heroCopy.cta}
      </Button>
      {/* 안내가 나타날 때 화면 읽기가 읽도록 영역은 항상 둔다. */}
      <div role="status">
        {ownNotice && (
          // 고정 버튼은 안내가 버튼 위에 놓인다(StickyCTA의 flex-col-reverse).
          <SignupNotice notice={ownNotice} className={source === 'sticky' ? 'mb-2' : 'mt-3'} />
        )}
      </div>
    </>
  )
}
