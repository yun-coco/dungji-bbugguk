import { Building2, House } from 'lucide-react'
import { heroCopy, problemCopy } from '@/constants/landingCopy'
import { cn } from '@/lib/utils'
import calendar from '../shared/fluent/calendar.png'
import house from '../shared/fluent/house.png'
import worldMap from '../shared/fluent/world_map.png'
import logo from '../shared/logo-3d.png'
import NestStage from './NestStage'

/** 좌우 padding 20/32/40, 내용 최대 폭 1120, 섹션 padding 64/80/96 */
const containerClass = 'mx-auto w-full max-w-[1200px] px-5 py-16 md:px-8 md:py-20 lg:px-10 lg:py-24'

/** 알림 카드 순서(기숙사, 쉐어하우스)와 같은 순서의 아이콘 */
const notificationIcons = [Building2, House]

/** 질문 순서(모집 공고, 빈방, 주변 시설)와 같은 순서의 3D 그림 */
const problemArts = [calendar, house, worldMap]

/**
 * 원본의 줄바꿈을 한 줄씩 보여 준다. 좁아서 넘치는 줄은 단어 단위로 고르게 나눈다.
 * @param props.lines 문구 줄 배열
 */
function Lines({ lines }: { lines: readonly string[] }) {
  return lines.map((line) => (
    <span key={line} className="block text-balance">
      {line}{' '}
    </span>
  ))
}

/** 상단 바: 작은 로고와 서비스 이름. 높이 56/64/64, 좌우 정렬은 본문과 같다 */
function TopBar() {
  return (
    <header className="h-14 border-b border-line bg-page font-sans md:h-16">
      <div className="mx-auto flex h-full w-full max-w-[1200px] items-center gap-2 px-5 md:px-8 lg:px-10">
        <img src={logo} alt="" width={640} height={640} className="size-10" />
        <span className="text-lg font-extrabold tracking-[-0.02em]">둥지뻐꾹</span>
      </div>
    </header>
  )
}

/** 정적 알림 카드 목업 2개 */
function NotificationCards() {
  return (
    <ul className="relative flex flex-col gap-3">
      {heroCopy.mockupCards.map((card, index) => {
        const Icon = notificationIcons[index] ?? House
        return (
          <li
            key={card.title}
            className={cn(
              'flex items-center gap-3 rounded-2xl border border-line bg-page p-4 lg:gap-4 lg:p-5',
              'shadow-[0_16px_32px_-20px_rgb(70_40_17/0.28)]',
              index === 0 ? 'mr-3 lg:mr-10' : 'ml-3 lg:ml-10',
            )}
          >
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-action text-white">
              <Icon className="size-5.5" strokeWidth={2.2} aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <strong className="block text-base leading-snug font-bold">{card.title}</strong>
              <span className="mt-1 block text-sm leading-normal text-balance text-sub">
                {card.body}
              </span>
            </span>
          </li>
        )
      })}
    </ul>
  )
}

/** Hero: 모바일은 중앙 정렬 세로, 768부터 왼쪽 글·CTA와 오른쪽 그림·목업 2열 */
function Hero() {
  return (
    <section className="bg-band">
      <div
        className={cn(containerClass, 'grid items-center gap-12 md:grid-cols-2 md:gap-8 lg:gap-12')}
      >
        <div className="min-w-0 text-center md:text-left">
          <p className="text-[0.9375rem] font-semibold text-sub lg:text-lg">{heroCopy.eyebrow}</p>
          <h1 className="mt-3 text-[clamp(1.625rem,8.7vw,2.375rem)] leading-[1.28] font-extrabold tracking-[-0.025em] md:text-[2.125rem] lg:mt-5 lg:text-[2.625rem] xl:text-[3.5rem]">
            <Lines lines={heroCopy.title} />
          </h1>
          <p className="mt-5 text-base leading-[1.7] text-sub lg:mt-7 lg:text-lg">
            <Lines lines={heroCopy.description} />
          </p>
          <button
            type="button"
            className="mt-8 inline-flex h-12 cursor-pointer items-center justify-center rounded-xl bg-action px-6 text-base font-bold text-white transition-colors hover:bg-action-hover focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink motion-reduce:transition-none lg:mt-10"
          >
            {heroCopy.cta}
          </button>
          <p className="mt-3 text-sm text-sub">{heroCopy.launchNotice}</p>
        </div>

        <div className="mx-auto w-full max-w-[420px] min-w-0 md:max-w-[460px]">
          <div className="mx-auto w-[86%] lg:w-[84%]">
            <NestStage />
          </div>
          <NotificationCards />
        </div>
      </div>
    </section>
  )
}

/** Problem: 옅은 테두리 카드 3장. 모바일 세로, 768부터 3열 */
function Problem() {
  return (
    <section>
      <div className={containerClass}>
        <h2 className="text-center text-[1.75rem] leading-[1.34] font-extrabold tracking-[-0.025em] md:text-[2.25rem] lg:text-[2.75rem]">
          <Lines lines={problemCopy.title} />
        </h2>
        <ul className="mt-10 grid gap-3 md:mt-12 md:grid-cols-3 md:gap-4 lg:mt-14 lg:gap-6">
          {problemCopy.items.map((item, index) => (
            <li
              key={item.question}
              className="flex min-w-0 flex-col items-center rounded-3xl border border-line p-4 text-center md:p-5 lg:p-6"
            >
              {/* 그림은 장식이다. 화면에서는 위에, 읽는 순서에서는 질문이 먼저다. */}
              <h3 className="text-lg leading-snug font-bold tracking-[-0.01em] text-balance lg:text-[1.375rem]">
                {item.question}
              </h3>
              <p className="mt-3 pb-4 text-[0.9375rem] leading-[1.7] text-sub lg:pb-5">
                <Lines lines={item.answer} />
              </p>
              <div className="relative -order-1 mt-4 mb-7 lg:mt-8 lg:mb-9">
                <span className="absolute inset-x-1 -bottom-3 h-5 rounded-[50%] bg-[radial-gradient(closest-side,rgb(70_40_17/0.18),transparent)]" />
                <img
                  src={problemArts[index]}
                  alt=""
                  width={256}
                  height={256}
                  className="relative size-28 md:size-24 lg:size-36"
                />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/** D08 시안 버전1: 상단 바, Hero, Problem */
export default function Concept() {
  return (
    <>
      <TopBar />
      <main className="font-sans">
        <Hero />
        <Problem />
      </main>
    </>
  )
}
