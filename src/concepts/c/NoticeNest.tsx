import { Bell, Building2, House } from 'lucide-react'
import type { CSSProperties } from 'react'
import { heroCopy } from '@/constants/landingCopy'
import { cn } from '@/lib/utils'
import TornSheet from './TornSheet'

const noticeIcons = [Building2, House]

/** 둥지를 이루는 종이 띠. 앞에 적을수록 뒤에 깔린다. [아래, 왼쪽, 오른쪽] 위치는 rem, 기울기는 deg. */
const twigs = [
  { seed: 23, tone: 'sand', bottom: 3.5, left: 0, right: 5, tilt: 9 },
  { seed: 41, tone: 'kraft', bottom: 3.25, left: 5.5, right: 0, tilt: -11 },
  { seed: 59, tone: 'kraft', bottom: 2, left: 0.5, right: 3, tilt: 5 },
  { seed: 77, tone: 'sand', bottom: 1.75, left: 3, right: 0, tilt: -6 },
  { seed: 95, tone: 'kraft', bottom: 0.5, left: 1, right: 2, tilt: -2 },
  { seed: 113, tone: 'sand', bottom: 0, left: 3.5, right: 1.5, tilt: 3 },
] as const

/**
 * 종이 띠 하나의 위치를 CSS 변수로 바꾼다.
 * @param twig 띠 설정
 * @returns TornSheet를 감싸는 요소에 넣을 style
 */
function toTwigStyle(twig: (typeof twigs)[number]) {
  return {
    bottom: `${twig.bottom}rem`,
    left: `${twig.left}rem`,
    right: `${twig.right}rem`,
    transform: `rotate(${twig.tilt}deg)`,
  } as CSSProperties
}

/**
 * Hero 목업. 찢긴 색종이를 겹친 "둥지" 위에 정적인 알림 카드 2개를 올린다.
 */
function NoticeNest() {
  return (
    <div className="nest" data-slot="hero-notices" data-kind="product">
      <TornSheet seed={7} className="nest__sky" />

      <ul className="notices">
        {heroCopy.mockupCards.map((card, index) => {
          const Icon = noticeIcons[index] ?? House

          return (
            <li key={card.title} className="notice">
              <Icon aria-hidden="true" className="notice__icon" size={36} strokeWidth={2} />
              <div className="notice__text">
                <p className="notice__title">{card.title}</p>
                <p className="notice__body">{card.body}</p>
              </div>
            </li>
          )
        })}
      </ul>

      {twigs.map((twig) => (
        <TornSheet
          key={twig.seed}
          seed={twig.seed}
          className={cn('nest__twig', `nest__twig--${twig.tone}`)}
          style={toTwigStyle(twig)}
        />
      ))}

      <span aria-hidden="true" className="nest__bell">
        <Bell size={40} strokeWidth={2.25} />
      </span>
    </div>
  )
}

export default NoticeNest
