import calendar from '@/assets/fluent/calendar.png'
import house from '@/assets/fluent/house.png'
import worldMap from '@/assets/fluent/world_map.png'
import { Section, SectionTitle } from '@/components/layout/Section'
import { FloatingArt } from '@/components/ui/floating-art'
import { Lines } from '@/components/ui/lines'
import { problemCopy } from '@/constants/landingCopy'

/** 질문 순서(모집 공고, 빈방, 주변 시설)와 같은 순서의 3D 그림 */
const problemArts = [calendar, house, worldMap]

/** Problem: 옅은 테두리 카드 3장. 모바일 세로, 768부터 3열 */
export function Problem() {
  return (
    <Section>
      <SectionTitle lines={problemCopy.title} />
      <ul className="mt-10 grid gap-3 md:mt-12 md:grid-cols-3 md:gap-4 lg:mt-14 lg:gap-6">
        {problemCopy.items.map((item, index) => (
          <li
            key={item.question}
            className="flex min-w-0 flex-col items-center rounded-3xl border border-line p-4 text-center md:p-5 lg:p-6"
          >
            {/* 그림은 장식이다. 화면에서는 위에, 읽는 순서에서는 질문이 먼저다. */}
            <h3 className="max-w-full text-lg leading-snug font-bold tracking-[-0.01em] text-balance lg:text-[1.375rem]">
              {item.question}
            </h3>
            <p className="mt-3 max-w-full pb-4 text-[0.9375rem] leading-[1.7] text-sub lg:pb-5">
              <Lines lines={item.answer} />
            </p>
            <FloatingArt
              src={problemArts[index]!}
              className="-order-1 mt-4 mb-7 lg:mt-8 lg:mb-9"
              imgClassName="size-18.75 md:size-16 lg:size-24"
            />
          </li>
        ))}
      </ul>
    </Section>
  )
}
