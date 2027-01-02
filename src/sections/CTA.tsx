import bell from '@/assets/fluent/bell.png'
import { Section, SectionTitle } from '@/components/layout/Section'
import { FloatingArt } from '@/components/ui/floating-art'
import { Lines } from '@/components/ui/lines'
import { ctaCopy } from '@/constants/landingCopy'
import { SignupCta } from '@/features/signup/SignupCta'

/** 하단 CTA: 진한 갈색 바탕으로 마무리한다. 모바일은 버튼 전체 너비, 768부터 고정 너비 버튼을 가운데 둔다. */
export function CTA() {
  return (
    <Section
      className="bg-ink text-page"
      containerClassName="flex flex-col items-center text-center"
    >
      {/* 종은 제목 왼쪽에 놓고, 제목만 왼쪽 정렬한다. 둘을 묶어 가운데에 둔다. */}
      <div className="flex items-center gap-2 min-[360px]:gap-3 md:gap-6">
        <FloatingArt
          src={bell}
          className="shrink-0"
          imgClassName="size-10 min-[360px]:size-16 md:size-24 lg:size-32"
        />
        <SectionTitle lines={ctaCopy.title} className="text-left" />
      </div>
      <p className="mt-5 text-base leading-[1.7] text-band lg:text-lg">
        <Lines lines={ctaCopy.description} />
      </p>
      <SignupCta
        source="bottom"
        className="mt-8 w-full focus-visible:outline-page md:w-80 lg:mt-10"
      />
    </Section>
  )
}
