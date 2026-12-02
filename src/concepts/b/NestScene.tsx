import { Bell, Building2, House } from 'lucide-react'
import { heroCopy } from '@/constants/landingCopy'
import { cn } from '@/lib/utils'

/** 알림 카드 2개의 아이콘과 색. 순서는 heroCopy.mockupCards와 같다. */
const cardStyles = [
  { Icon: Building2, tile: 'bg-action text-paper' },
  { Icon: House, tile: 'bg-sky-ink text-paper' },
] as const

/** 둥지를 이루는 나뭇가지. [경로, 색 클래스, 굵기] */
const twigs = [
  ['M30 36 C 110 72, 290 72, 370 36', 'stroke-twig-light', 7],
  ['M16 30 C 100 86, 268 80, 388 50', 'stroke-twig', 5],
  ['M24 56 C 120 66, 296 90, 384 28', 'stroke-twig', 5],
  ['M34 52 C 90 108, 300 104, 372 44', 'stroke-twig-light', 4],
  ['M40 70 C 140 80, 270 116, 360 66', 'stroke-twig-light', 6],
  ['M44 68 C 130 128, 250 92, 366 58', 'stroke-twig', 6],
  ['M62 92 C 150 100, 250 134, 340 88', 'stroke-twig', 5],
  ['M72 100 C 150 140, 262 110, 346 82', 'stroke-twig-light', 4],
  ['M104 118 C 170 124, 236 142, 300 116', 'stroke-twig-light', 5],
  ['M52 48 C 130 96, 280 96, 346 48', 'stroke-twig-dark', 3],
  ['M6 46 C 30 56, 62 66, 96 66', 'stroke-twig', 4],
  ['M306 70 C 344 62, 370 44, 394 18', 'stroke-twig-light', 4],
  ['M14 18 C 24 34, 38 48, 58 58', 'stroke-twig-dark', 3],
] as const

/**
 * Hero 목업. 뻐꾹 하고 울리는 종 아래, 둥지에 담긴 알림 카드 2개. 정적이다.
 */
function NestScene() {
  return (
    <div
      data-ui="alert-cards"
      className="bg-sky rounded-card flex h-full flex-col items-center overflow-hidden p-3 md:p-2 lg:px-8 lg:pt-4 lg:pb-6"
    >
      <div
        aria-hidden="true"
        className="relative flex min-h-[5.5rem] w-full flex-1 justify-center md:min-h-36"
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
          <span className="border-paper/45 absolute top-1/2 left-1/2 size-52 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 max-md:size-[5.5rem]" />
          <span className="border-paper/70 absolute top-1/2 left-1/2 size-36 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 max-md:size-[4.5rem]" />
          <span className="bg-paper relative flex size-20 items-center justify-center rounded-full max-md:size-14">
            <Bell className="text-action size-9 -rotate-12 max-md:size-7" strokeWidth={2.25} />
            <span className="bg-action border-paper absolute top-1 right-1 size-4 rounded-full border-[3px]" />
          </span>
        </div>
      </div>

      <ul className="relative z-10 grid w-full max-w-sm gap-3 md:gap-4 lg:gap-6">
        {heroCopy.mockupCards.map((card, index) => {
          const { Icon, tile } = cardStyles[index] ?? cardStyles[0]

          return (
            <li
              key={card.title}
              className="bg-paper rounded-panel flex items-start gap-3 p-4 text-left shadow-[0_10px_24px_-14px_rgb(37_48_58/0.45)] md:p-5 lg:p-6"
            >
              <span
                aria-hidden="true"
                className={cn('flex size-10 shrink-0 items-center justify-center rounded-xl', tile)}
              >
                <Icon className="size-5" />
              </span>
              <span className="min-w-0">
                <span className="block text-base leading-snug font-medium">{card.title}</span>
                <span className="text-muted mt-1 block text-sm leading-normal">{card.body}</span>
              </span>
            </li>
          )
        })}
      </ul>

      <svg
        aria-hidden="true"
        viewBox="0 0 400 140"
        fill="none"
        strokeLinecap="round"
        className="w-full max-w-[13rem] shrink-0 md:max-w-[20rem] lg:max-w-sm"
      >
        <path
          d="M30 36 C 52 150, 348 150, 370 36 C 290 70, 110 70, 30 36 Z"
          className="fill-twig-dark"
        />
        {twigs.map(([path, color, width]) => (
          <path key={path} d={path} className={color} strokeWidth={width} />
        ))}
      </svg>
    </div>
  )
}

export default NestScene
