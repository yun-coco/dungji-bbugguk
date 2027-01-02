import { ArrowDown, ArrowRight } from 'lucide-react'
import bell from '@/assets/fluent/bell.png'
import pencil from '@/assets/fluent/pencil.png'
import { Section, SectionTitle } from '@/components/layout/Section'
import { Lines } from '@/components/ui/lines'
import { NotificationList } from '@/components/ui/notification-list'
import { solutionCopy } from '@/constants/landingCopy'
import { recruitNotifications } from '@/sections/recruitNotifications'
import { cn } from '@/lib/utils'

/** After 순서(등록, 알림 받기)와 같은 순서의 3D 그림. 알림 카드와 구분되게 바탕 없이 놓는다. */
const afterArts = [pencil, bell]

const panelClass = 'flex min-w-0 flex-col rounded-3xl p-4 md:p-5 lg:p-6'

/** Solution: Before에서 After로 화살표를 따라 비교한다. 모바일 세로(↓), 768부터 좌우(→) */
export function Solution() {
  const { before, after } = solutionCopy

  return (
    <Section className="bg-band">
      <SectionTitle lines={solutionCopy.title} />
      <div className="mt-10 grid gap-3 md:mt-12 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:mt-14 lg:gap-5">
        <div className={cn(panelClass, 'bg-page')}>
          <h3 className="text-lg font-bold text-sub">{before.label}</h3>
          <ul className="mt-4 flex flex-col gap-3 text-[0.9375rem] leading-[1.7] text-sub lg:text-base">
            {before.items.map((item) => (
              <li key={item} className="flex gap-3">
                <span className="mt-[0.7em] size-1.5 shrink-0 rounded-full bg-sub" aria-hidden />
                <span className="min-w-0">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <span
          className="grid size-11 place-items-center self-center justify-self-center rounded-full bg-ink text-page"
          aria-hidden="true"
        >
          <ArrowDown className="size-6 md:hidden" strokeWidth={2.4} />
          <ArrowRight className="hidden size-6 md:block" strokeWidth={2.4} />
        </span>

        <div className={cn(panelClass, 'border border-line bg-page shadow-card')}>
          <h3 className="text-lg font-bold">{after.label}</h3>
          <ul className="mt-4 flex flex-1 flex-col justify-center gap-4">
            {after.items.map((lines, index) => {
              return (
                <li key={lines[0]} className="flex items-center gap-3 lg:gap-4">
                  <img
                    src={afterArts[index]}
                    alt=""
                    width={256}
                    height={256}
                    loading="lazy"
                    className="size-7 shrink-0 lg:size-8"
                  />
                  <span className="min-w-0 text-base leading-normal font-bold lg:text-lg">
                    <Lines lines={lines} />
                  </span>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
      <p className="mt-10 text-center text-lg leading-normal font-bold md:mt-12 lg:text-[1.375rem]">
        <Lines lines={solutionCopy.closing} />
      </p>
      <div className="mx-auto mt-8 w-full max-w-[420px] md:max-w-[460px] lg:mt-10">
        <NotificationList items={recruitNotifications} staggered />
      </div>
    </Section>
  )
}
