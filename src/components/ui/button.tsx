import { cva } from 'class-variance-authority'
import { Slot } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

/**
 * shadcn/ui Button(radix-nova)을 디자인 시스템에 맞춘 것.
 * 승인된 모양은 하나뿐이라 variant·size는 두지 않는다. 상태 값의 원본은 docs/design/DESIGN_SYSTEM.md다.
 */
const buttonVariants = cva([
  'inline-flex min-h-12 shrink-0 cursor-pointer items-center justify-center rounded-xl px-6 py-2',
  'bg-action text-center text-base font-bold text-on-action',
  'transition-[color,background-color,scale] duration-150 ease-out motion-reduce:transition-none',
  'active:scale-[0.97] motion-reduce:active:scale-100 disabled:active:scale-100',
  'hover:bg-action-hover active:bg-action-hover',
  'focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink',
  'disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-action disabled:active:bg-action',
])

/**
 * 신청 등 주요 행동에 쓰는 버튼.
 * @param props button 속성. asChild를 켜면 button 대신 자식 요소(링크 등)에 모양을 입힌다.
 */
function Button({
  className,
  asChild = false,
  ...props
}: ComponentProps<'button'> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : 'button'

  return <Comp data-slot="button" className={cn(buttonVariants(), className)} {...props} />
}

export { Button }
