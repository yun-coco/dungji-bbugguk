import type { ReactNode } from 'react'
import magnifyingGlass from '@/assets/fluent/magnifying_glass.png'
import moneyBag from '@/assets/fluent/money_bag.png'
import { Section, SectionTitle } from '@/components/layout/Section'
import { Lines } from '@/components/ui/lines'
import { featuresCopy } from '@/constants/landingCopy'
import { CostCompareMockup } from '@/sections/CostCompareMockup'
import { NearbyMapMockup } from '@/sections/NearbyMapMockup'
import { cn } from '@/lib/utils'

const features: {
  copy: { title: string; body: readonly string[] }
  art: string
  mockup: ReactNode
}[] = [
  { copy: featuresCopy.nearby, art: magnifyingGlass, mockup: <NearbyMapMockup /> },
  { copy: featuresCopy.costs, art: moneyBag, mockup: <CostCompareMockup /> },
]

/**
 * 문장 끝에 이모지를 적은 것처럼 그림을 붙인다. 그림만 다음 줄로 넘어가지 않게 마지막 낱말과 묶는다.
 * @param props.title 소제목 문장
 * @param props.src 장식 그림 주소
 */
function TitleWithEmoji({ title, src }: { title: string; src: string }) {
  const lastSpace = title.lastIndexOf(' ') + 1

  return (
    <>
      {title.slice(0, lastSpace)}
      <span className="whitespace-nowrap">
        {title.slice(lastSpace)}
        <img
          src={src}
          alt=""
          width={256}
          height={256}
          loading="lazy"
          className="ml-1 inline-block size-[1.3em] align-[-0.25em]"
        />
      </span>
    </>
  )
}

/** Features: 모바일은 글→목업 세로, 768부터 2열이며 목업 위치를 줄마다 번갈아 놓고 글은 목업 쪽으로 정렬한다. */
export function Features() {
  return (
    <Section>
      <SectionTitle lines={featuresCopy.title} />
      <div className="mt-12 flex flex-col gap-16 md:mt-14 md:gap-20 lg:mt-16 lg:gap-24">
        {features.map(({ copy, art, mockup }, index) => (
          <div
            key={copy.title}
            className="grid items-center gap-6 md:grid-cols-2 md:gap-8 lg:gap-12"
          >
            <div
              className={cn(
                'min-w-0 text-center',
                index % 2 === 1 ? 'md:order-2 md:text-left' : 'md:text-right',
              )}
            >
              <h3 className="text-[1.375rem] leading-snug font-bold tracking-[-0.01em] text-balance lg:text-[1.75rem]">
                <TitleWithEmoji title={copy.title} src={art} />
              </h3>
              <p className="mt-3 text-base leading-[1.7] text-sub lg:mt-4 lg:text-lg">
                <Lines lines={copy.body} />
              </p>
            </div>
            <div className="mx-auto w-full max-w-[420px] min-w-0 md:max-w-[460px]">{mockup}</div>
          </div>
        ))}
      </div>
    </Section>
  )
}
