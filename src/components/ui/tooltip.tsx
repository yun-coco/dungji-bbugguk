import { Tooltip as TooltipPrimitive } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

/**
 * shadcn/ui Tooltip(radix)을 디자인 시스템에 맞춘 것. 툴팁마다 Provider를 두어 따로 감싸지 않아도 된다.
 * @param props Root 속성. open·onOpenChange로 직접 열고 닫을 수 있다.
 */
function Tooltip({ delayDuration = 200, ...props }: ComponentProps<typeof TooltipPrimitive.Root>) {
  return (
    <TooltipPrimitive.Provider delayDuration={delayDuration}>
      <TooltipPrimitive.Root data-slot="tooltip" {...props} />
    </TooltipPrimitive.Provider>
  )
}

/**
 * 툴팁을 여는 요소. 보통 asChild로 버튼에 붙인다.
 * @param props Trigger 속성
 */
function TooltipTrigger(props: ComponentProps<typeof TooltipPrimitive.Trigger>) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />
}

/**
 * 툴팁 말풍선. `ink` 바탕에 `page` 글자이고, 버튼 쪽으로 꼬리가 난다.
 * 하단 CTA처럼 바탕이 같은 `ink`인 곳에서도 보이도록 `sub` 테두리를 둔다.
 * 고정 신청 버튼(z-10) 위에 오도록 body에 그린다.
 * @param props Content 속성
 */
function TooltipContent({
  className,
  children,
  sideOffset = 8,
  collisionPadding = 16,
  ...props
}: ComponentProps<typeof TooltipPrimitive.Content>) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        data-slot="tooltip-content"
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        className={cn(
          'z-50 max-w-[calc(100vw-32px)] rounded-xl border border-sub bg-ink px-3 py-2 text-left text-sm leading-[1.7] text-page',
          className,
        )}
        {...props}
      >
        {children}
        {/* 테두리 1px 위로 겹쳐 말풍선과 꼬리가 이어져 보이게 한다. */}
        <TooltipPrimitive.Arrow width={14} height={7} className="-mt-px fill-ink" />
      </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
  )
}

export { Tooltip, TooltipContent, TooltipTrigger }
