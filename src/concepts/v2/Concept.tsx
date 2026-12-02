import { Bell, GraduationCap, House } from 'lucide-react'

import { heroCopy, problemCopy } from '@/constants/landingCopy'
import { cn } from '@/lib/utils'

import logo from '../shared/logo.png'
import { CalendarArt, DoorArt, MapArt } from './Illustrations'

/** 가로 폭 규칙(좌우 padding 20/32/40, 본문 최대 1120)을 한 곳에서 정한다. */
const container = 'mx-auto w-full max-w-[1200px] px-5 md:px-8 lg:px-10'

/** Problem 카드 순서대로의 색(병아리 몸, 배, 외곽선)과 그림 */
const problemStyles = [
  { Art: CalendarArt, card: 'bg-chick text-ink' },
  { Art: DoorArt, card: 'bg-belly text-ink' },
  { Art: MapArt, card: 'bg-nest text-white' },
]

/**
 * 원본 카피의 줄바꿈을 한 줄씩 보여 준다.
 * @param props.lines 줄 단위 문구
 * @returns 줄마다 block인 span 목록
 */
function Lines({ lines }: { lines: readonly string[] }) {
  return lines.map((line) => (
    <span key={line} className="block">
      {line}{' '}
    </span>
  ))
}

/**
 * 병아리와 알림 말풍선 2개로 만든 정적 목업.
 * @returns Hero 오른쪽(모바일은 아래) 영역
 */
function ChickStage() {
  const [dormCard, shareHouseCard] = heroCopy.mockupCards

  return (
    <div className="bg-belly border-nest relative isolate flex flex-col overflow-hidden rounded-[2rem] border-[3px] p-4 md:p-5 lg:p-7">
      <NotificationBubble
        {...dormCard}
        Icon={Bell}
        position="bubble-tail-down self-start"
        tile="bg-chick"
      />

      <div className="relative mx-auto -my-1 w-full max-w-[17rem] md:max-w-[19rem] lg:max-w-[23rem]">
        <span
          aria-hidden="true"
          className="absolute inset-x-[7%] bottom-[2%] -z-10 h-[17%] bg-belly-shade rounded-[50%]"
        />
        <span
          aria-hidden="true"
          className="absolute top-[20%] left-0 size-4 rotate-45 rounded-[4px] bg-white"
        />
        <span
          aria-hidden="true"
          className="absolute top-[12%] right-[3%] size-6 rotate-45 rounded-[6px] bg-white"
        />
        <img src={logo} alt="" width={640} height={640} className="block h-auto w-full" />
      </div>

      <NotificationBubble
        {...shareHouseCard}
        Icon={House}
        position="bubble-tail-up self-end"
        tile="bg-leaf"
      />
    </div>
  )
}

interface NotificationBubbleProps {
  title: string
  body: string
  Icon: typeof Bell
  position: string
  tile: string
}

/**
 * 알림 카드 한 개를 말풍선 모양으로 보여 준다.
 * @param props 문구, 아이콘, 말풍선 위치
 * @returns 말풍선 카드
 */
function NotificationBubble({ title, body, Icon, position, tile }: NotificationBubbleProps) {
  return (
    <div
      className={cn('bubble z-10 flex max-w-full items-center gap-3 px-3 py-3 lg:px-4', position)}
    >
      <span
        aria-hidden="true"
        className={cn('grid size-11 shrink-0 place-items-center rounded-2xl lg:size-12', tile)}
      >
        <Icon className="size-6" strokeWidth={2.5} />
      </span>
      <p className="min-w-0 pr-1">
        <strong className="font-display block text-[1.0625rem] leading-snug font-normal lg:text-xl">
          {title}
        </strong>
        <span className="text-sub block text-[0.8125rem] leading-normal font-bold lg:text-sm">
          {body}
        </span>
      </p>
    </div>
  )
}

/**
 * 첫 화면. 모바일은 글, 버튼, 그림 순서의 한 열이고 태블릿부터 두 열이다.
 * @returns Hero 구역
 */
function Hero() {
  return (
    <section className="py-16 md:py-20 lg:py-24">
      <div className={cn(container, 'grid items-center gap-8 md:grid-cols-2 lg:gap-12')}>
        <div className="@container flex min-w-0 flex-col items-center text-center md:items-start md:text-left">
          <p className="text-sub flex items-center gap-2 text-sm font-extrabold lg:text-base">
            <span aria-hidden="true" className="bg-leaf grid size-7 place-items-center rounded-lg">
              <GraduationCap className="text-ink size-[1.125rem]" strokeWidth={2.5} />
            </span>
            {heroCopy.eyebrow}
          </p>
          <h1 className="mt-4 text-[clamp(1.625rem,9.7cqw,3.25rem)] leading-[1.22]">
            <Lines lines={heroCopy.title} />
          </h1>
          <p className="text-sub mt-4 text-[0.9375rem] leading-[1.75] font-bold lg:mt-6 lg:text-lg">
            <Lines lines={heroCopy.description} />
          </p>
          <button type="button" className="chunky-button mt-6 w-full md:w-auto lg:mt-8">
            {heroCopy.cta}
          </button>
          <p className="text-sub mt-3 text-[0.8125rem] lg:text-sm">{heroCopy.launchNotice}</p>
        </div>

        <ChickStage />
      </div>
    </section>
  )
}

/**
 * 집을 구할 때 겪는 일 세 가지. 모바일은 한 열, 태블릿부터 세 열이다.
 * @returns Problem 구역
 */
function Problem() {
  return (
    <section className="bg-band border-line border-t-2 py-16 md:py-20 lg:py-24">
      <div className={container}>
        <h2 className="text-center text-[1.75rem] leading-[1.3] md:text-4xl lg:text-[2.75rem]">
          <Lines lines={problemCopy.title} />
        </h2>
        <ul className="mt-8 grid gap-3 md:mt-12 md:grid-cols-3 md:gap-4 lg:gap-6">
          {problemCopy.items.map((item, index) => {
            const { Art, card } = problemStyles[index]!

            return (
              <li
                key={item.question}
                className={cn(
                  'border-nest flex min-w-0 flex-col rounded-[1.75rem] border-[3px] p-4 md:p-5 lg:p-6',
                  card,
                )}
              >
                <h3 className="text-[1.375rem] leading-[1.4] md:flex md:min-h-[2lh] md:items-end md:text-[1.1875rem] lg:text-2xl">
                  {item.question}
                </h3>
                <p className="mt-3 text-[0.9375rem] leading-[1.7] font-bold text-pretty md:text-sm lg:text-base">
                  <Lines lines={item.answer} />
                </p>
                <Art className="mt-auto h-auto w-32 self-end pt-4 md:order-first md:mt-0 md:mb-4 md:w-36 md:self-center md:pt-0 lg:mb-6 lg:w-48" />
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

/** D08 시안 버전2: 병아리가 소식을 알려 주는 통통한 평면 디자인. */
export default function Concept() {
  return (
    <main>
      <Hero />
      <Problem />
    </main>
  )
}
