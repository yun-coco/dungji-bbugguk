import { BedDouble, Building2, GraduationCap, House } from 'lucide-react'
import { exampleCopy } from '@/constants/landingCopy'
import { cn } from '@/lib/utils'

const { places, school } = exampleCopy

/** 지도 위 주거시설 표시. 위치는 실제와 관계없는 예시다. */
const pins = [
  { id: 'dorm', label: places.dorm, icon: Building2, position: 'top-[10%] left-[8%]' },
  { id: 'hall', label: places.hall, icon: BedDouble, position: 'top-[18%] right-[7%]' },
  { id: 'shareA', label: places.shareHouse, icon: House, position: 'bottom-[12%] left-[11%]' },
  { id: 'shareB', label: places.shareHouse, icon: House, position: 'right-[6%] bottom-[22%]' },
]

const pinClass =
  'absolute flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-bold whitespace-nowrap @max-[17rem]:static @max-[17rem]:translate-none @max-[17rem]:px-2 @max-[17rem]:whitespace-normal'

/**
 * 학교와 주변 주거시설을 보여 주는 정적 예시 지도. 지도 서비스를 쓰지 않고 직접 그린다.
 * 글자를 크게 키워 지도 폭이 17rem보다 좁아지면 표시가 겹치지 않게 줄지어 놓는다.
 */
export function NearbyMapMockup() {
  return (
    <div className="@container">
      <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-band @max-[17rem]:aspect-auto">
        <svg
          viewBox="0 0 400 300"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 size-full fill-none stroke-page"
          aria-hidden="true"
        >
          <path d="M-20 108 C 90 96 150 150 240 142 S 360 100 420 112" strokeWidth="18" />
          <path d="M138 -20 C 150 70 118 160 160 320" strokeWidth="14" />
          <path d="M-20 226 L 420 196" strokeWidth="10" />
          <path d="M292 -20 L 268 320" strokeWidth="8" />
        </svg>
        <ul className="@max-[17rem]:relative @max-[17rem]:flex @max-[17rem]:flex-wrap @max-[17rem]:justify-center @max-[17rem]:gap-2 @max-[17rem]:p-3">
          <li
            className={cn(
              pinClass,
              'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-ink text-page shadow-card',
            )}
          >
            <GraduationCap className="size-4" aria-hidden="true" />
            {school.value}
          </li>
          {pins.map(({ id, label, icon: Icon, position }) => (
            <li
              key={id}
              className={cn(pinClass, 'border border-line bg-page shadow-card', position)}
            >
              <Icon className="size-4" aria-hidden="true" />
              {label}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
