import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

/**
 * 글자 링크. ink 글자에 밑줄(간격 3px, 마우스를 올리면 2px)이며 focus 모양은 버튼과 같다.
 * @param props a 속성
 */
export function TextLink({ className, children, ...props }: ComponentProps<'a'>) {
  return (
    <a
      className={cn(
        'text-ink underline underline-offset-3 hover:decoration-2',
        'focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink',
        className,
      )}
      {...props}
    >
      {children}
    </a>
  )
}
