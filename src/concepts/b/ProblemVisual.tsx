import {
  Bell,
  CircleQuestionMark,
  Clock,
  Coffee,
  GraduationCap,
  House,
  Map,
  MapPin,
  Newspaper,
} from 'lucide-react'
import { cn } from '@/lib/utils'

/** 달력 21칸 가운데 모집 공고가 올라온 날과 뒤늦게 확인한 날 */
const postedDay = 9
const noticedDay = 18

/**
 * 공고가 올라온 날과 한참 뒤 확인한 날을 보여 주는 글자 없는 달력.
 */
function MissedCalendar() {
  return (
    <div className="bg-paper w-full max-w-60 rounded-xl p-3 md:p-2 lg:p-3">
      <div className="bg-sky mb-3 h-2.5 w-1/3 rounded-full" />
      <div className="grid grid-cols-7 gap-1.5 md:gap-1 lg:gap-1.5">
        {Array.from({ length: 21 }, (_, day) => (
          <span
            key={day}
            className={cn(
              'flex aspect-square items-center justify-center rounded-md',
              day < noticedDay ? 'bg-sky-soft' : 'bg-mist',
              day === postedDay && 'bg-action text-paper',
              day === noticedDay && 'bg-paper border-sky-ink text-sky-ink border-2',
            )}
          >
            {day === postedDay && <Bell className="size-3/5" />}
            {day === noticedDay && <Clock className="size-3/5" />}
          </span>
        ))}
      </div>
    </div>
  )
}

/** 문의 말풍선 안 글 자리 길이 */
const askWidths = ['w-4/5', 'w-3/5', 'w-2/3'] as const

/**
 * 집마다 하나씩 보낸 문의와 아직 오지 않은 답을 보여 주는 글자 없는 대화 목록.
 */
function RepeatedAsks() {
  return (
    <div className="grid w-full max-w-60 gap-2">
      {askWidths.map((width) => (
        <div key={width} className="flex items-center gap-2">
          <span className="bg-paper text-sky-ink flex size-9 shrink-0 items-center justify-center rounded-full">
            <House className="size-4" />
          </span>
          <span className="bg-paper flex h-9 flex-1 items-center rounded-xl rounded-bl-sm px-3">
            <span className={cn('bg-sky h-2 rounded-full', width)} />
          </span>
          <CircleQuestionMark className="text-action size-6 shrink-0" />
        </div>
      ))}
    </div>
  )
}

/** 흩어진 정보처. 블로그, 카페, 지도, 또 어딘가. [아이콘, 위치] */
const sources = [
  [Newspaper, 'top-[4%] left-[4%]'],
  [Coffee, 'top-[10%] right-[6%]'],
  [Map, 'bottom-[6%] left-[14%]'],
  [MapPin, 'bottom-[2%] right-[12%]'],
] as const

/**
 * 학교를 가운데 두고 정보가 여기저기 흩어진 모습.
 */
function ScatteredSources() {
  return (
    <div className="relative h-full min-h-32 w-full max-w-60">
      <span className="border-sky-muted/40 absolute top-1/2 left-1/2 size-28 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-dashed" />
      <span className="bg-action text-paper absolute top-1/2 left-1/2 flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full">
        <GraduationCap className="size-7" />
      </span>
      {sources.map(([Icon, position]) => (
        <span
          key={position}
          className={cn(
            'bg-paper text-sky-ink absolute flex size-10 items-center justify-center rounded-xl',
            position,
          )}
        >
          <Icon className="size-5" />
        </span>
      ))}
    </div>
  )
}

/** problemCopy.items와 같은 순서 */
const visuals = [MissedCalendar, RepeatedAsks, ScatteredSources] as const

/**
 * Problem 카드의 꾸밈 그림. 글자가 없고 화면 읽기에서는 건너뛴다.
 * @param index problemCopy.items 안의 순서
 */
function ProblemVisual({ index }: { index: number }) {
  const Visual = visuals[index] ?? MissedCalendar

  return (
    <div
      aria-hidden="true"
      data-ui={Visual.name}
      className="bg-sky-soft rounded-panel flex h-40 items-center justify-center overflow-hidden p-4 md:h-80 md:shrink-0 md:p-3 lg:h-48 lg:p-5 xl:h-72"
    >
      <Visual />
    </div>
  )
}

export default ProblemVisual
