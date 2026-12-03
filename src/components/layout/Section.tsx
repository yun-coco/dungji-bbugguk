import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

/**
 * 본문 폭과 좌우 여백. 좌우 20/32/40, 내용 최대 폭 1120(여백 포함 1200).
 * @param props div 속성
 */
export function Container({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      className={cn('mx-auto w-full max-w-[1200px] px-5 md:px-8 lg:px-10', className)}
      {...props}
    />
  )
}

/**
 * 랜딩의 한 구역. 위아래 여백 64/80/96의 Container를 section으로 감싼다.
 * @param props section 속성. className은 바깥 section(바탕색 등), containerClassName은 안쪽 배치에 쓴다.
 */
export function Section({
  children,
  containerClassName,
  ...props
}: ComponentProps<'section'> & { containerClassName?: string }) {
  return (
    <section {...props}>
      <Container className={cn('py-16 md:py-20 lg:py-24', containerClassName)}>
        {children}
      </Container>
    </section>
  )
}
