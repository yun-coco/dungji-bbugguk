import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

export type Notification = {
  title: string
  body: string
  icon: LucideIcon
}

/**
 * 정적 알림 카드 목업 목록. 누를 수 있는 요소가 아니다.
 * 글자를 크게 키워 글 자리가 좁아지면 글이 아이콘 아래로 내려간다.
 * @param props.items 알림 제목·설명·아이콘
 * @param props.staggered 켜면 카드를 좌우로 엇갈려 놓는다(Hero·Solution).
 * @param props.arriving 켜면 처음 한 번 카드가 하나씩 도착하듯 나타난다(Hero). reduced motion에서는 바로 보인다.
 */
export function NotificationList({
  items,
  staggered = false,
  arriving = false,
}: {
  items: readonly Notification[]
  staggered?: boolean
  arriving?: boolean
}) {
  return (
    <ul className="flex flex-col gap-3 text-left">
      {items.map(({ title, body, icon: Icon }, index) => (
        <li
          key={title}
          style={arriving ? { animationDelay: `${400 + index * 240}ms` } : undefined}
          className={cn(
            'flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-page p-4 shadow-card',
            staggered && 'lg:gap-4 lg:p-5',
            arriving && 'motion-safe:animate-arrive',
            staggered && (index % 2 === 0 ? 'mr-3 lg:mr-10' : 'ml-3 lg:ml-10'),
          )}
        >
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-action text-on-action">
            <Icon className="size-5.5" strokeWidth={2.2} aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1 basis-40">
            <strong className="block text-base leading-snug font-bold">{title}</strong>
            <span className="mt-1 block text-sm leading-normal text-balance text-sub">{body}</span>
          </span>
        </li>
      ))}
    </ul>
  )
}
