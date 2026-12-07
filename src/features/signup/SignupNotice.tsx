import { CircleAlert } from 'lucide-react'
import { TextLink } from '@/components/ui/text-link'
import { signupCopy } from '@/constants/landingCopy'
import { cn } from '@/lib/utils'
import type { SignupNoticeState } from './signupContext'

/**
 * 신청 팝업을 열지 못했을 때 버튼 곁에 보이는 작은 흰 상자. 직접 링크가 있어 툴팁이 아닌 상자로 둔다.
 * 어두운 바탕이나 본문 위에서도 읽히도록 바탕을 따로 둔다.
 * @param props.notice 보여 줄 안내
 * @param props.className 상자 바깥 여백 class
 */
export function SignupNotice({
  notice,
  className,
}: {
  notice: SignupNoticeState
  className?: string
}) {
  return (
    <div
      className={cn(
        'pointer-events-auto inline-flex max-w-full items-start gap-2 rounded-xl border border-line bg-page p-3 text-left text-sm leading-[1.7] text-ink',
        className,
      )}
    >
      <CircleAlert aria-hidden="true" className="mt-1 size-4 shrink-0 text-error" />
      <p>
        <span className="block">{signupCopy.openFailed}</span>
        <TextLink href={notice.directLink} target="_blank" rel="noopener noreferrer">
          {signupCopy.directLink}
        </TextLink>
      </p>
    </div>
  )
}
