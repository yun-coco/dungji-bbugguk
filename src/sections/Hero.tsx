import logo from '@/assets/logo-3d.webp'
import { Section } from '@/components/layout/Section'
import { Lines } from '@/components/ui/lines'
import { NotificationList } from '@/components/ui/notification-list'
import { heroCopy } from '@/constants/landingCopy'
import { SignupCta } from '@/features/signup/SignupCta'
import { recruitNotifications } from '@/sections/recruitNotifications'

/** Hero: 모바일은 가운데 정렬 세로, 768부터 왼쪽 글·CTA와 오른쪽 그림·목업 2열 */
export function Hero() {
  return (
    <Section
      className="bg-band"
      containerClassName="grid items-center gap-12 md:grid-cols-2 md:gap-8 lg:gap-12"
    >
      <div className="min-w-0 text-center md:text-left">
        <p className="text-[0.9375rem] font-semibold text-sub lg:text-lg">{heroCopy.eyebrow}</p>
        <h1 className="mt-3 text-[clamp(1.625rem,8.7vw,2.375rem)] leading-[1.28] font-extrabold tracking-[-0.025em] md:text-[2.125rem] lg:mt-5 lg:text-[2.625rem] xl:text-[3.5rem]">
          <Lines lines={heroCopy.title} />
        </h1>
        <p className="mt-5 text-base leading-[1.7] text-sub lg:mt-7 lg:text-lg">
          <Lines lines={heroCopy.description} />
        </p>
        <SignupCta source="hero" className="mt-3.75 lg:mt-6" />
        <p className="mt-1.5 text-xs text-sub/80 md:mt-[4.2px] md:pl-2">{heroCopy.releaseNotice}</p>
      </div>

      <div className="mx-auto w-full max-w-[420px] min-w-0 md:max-w-[460px]">
        {/* 3D 로고는 장식이다. 그림 아래 투명 여백을 당겨, 바닥 그림자(그림 폭의 4.5% 위)와
            첫 알림 카드 사이를 16px로 둔다. 너비와 margin의 %는 모두 부모 폭 기준이라 식이 맞는다.
            모바일은 첫 알림 카드가 첫 화면에 들어오도록 화면 높이에 맞춰 작게 둔다. */}
        <div
          className="relative mx-auto mb-[calc(16px-0.045*min(68%,30svh))] w-[min(68%,30svh)] md:mb-[calc(16px-0.045*86%)] md:w-[86%] lg:mb-[calc(16px-0.045*84%)] lg:w-[84%]"
          aria-hidden="true"
        >
          <span className="absolute inset-x-[17%] bottom-[4.5%] h-[9%] rounded-[50%] bg-[radial-gradient(closest-side,rgb(70_40_17/0.3),transparent)]" />
          <img
            src={logo}
            alt=""
            width={640}
            height={640}
            className="relative block h-auto w-full"
          />
        </div>
        <div className="relative">
          <NotificationList items={recruitNotifications} staggered arriving />
        </div>
      </div>
    </Section>
  )
}
