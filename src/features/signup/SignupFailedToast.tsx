import { CircleAlert, X } from 'lucide-react'
import { toast } from 'sonner'
import { TextLink } from '@/components/ui/text-link'
import { signupCopy } from '@/constants/landingCopy'

/**
 * 신청 팝업을 열지 못했을 때 화면 위에 띄우는 토스트. 툴팁과 같은 `ink` 바탕 말풍선 모양이다.
 * 직접 링크가 있어 저절로 사라지지 않고, 닫기·링크를 누르거나 다시 신청 버튼을 누르면 닫힌다.
 * @param props.toastId 닫을 때 쓰는 토스트 id
 * @param props.directLink 새 창에서 여는 신청 폼 주소
 */
export function SignupFailedToast({
  toastId,
  directLink,
}: {
  toastId: string | number
  directLink: string
}) {
  return (
    <div className="flex w-full items-start gap-2 rounded-xl border border-sub bg-ink py-3 pr-2 pl-3 text-left text-sm leading-[1.7] text-page">
      <CircleAlert aria-hidden="true" className="mt-1 size-4 shrink-0" />
      <p className="min-w-0 flex-1">
        <span className="block">{signupCopy.openFailed}</span>
        <TextLink
          href={directLink}
          target="_blank"
          rel="noopener noreferrer"
          className="text-page focus-visible:outline-page"
          onClick={() => toast.dismiss(toastId)}
        >
          {signupCopy.directLink}
        </TextLink>
      </p>
      <button
        type="button"
        aria-label={signupCopy.close}
        onClick={() => toast.dismiss(toastId)}
        className="-my-1 flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg focus-visible:outline-3 focus-visible:outline-offset-0 focus-visible:outline-page"
      >
        <X aria-hidden="true" className="size-4" />
      </button>
    </div>
  )
}
