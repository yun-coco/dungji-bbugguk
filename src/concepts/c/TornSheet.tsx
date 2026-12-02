import type { CSSProperties } from 'react'
import { cn } from '@/lib/utils'
import { tornEdge } from './tornEdge'

interface TornSheetProps {
  seed: number
  className?: string
  style?: CSSProperties
}

/**
 * 찢긴 색종이 한 장. 아래에 밝은 종이 속살(fringe)이 살짝 비치는 장식 요소다.
 */
function TornSheet({ seed, className, style }: TornSheetProps) {
  const sheetStyle = {
    ...style,
    '--torn-fringe': tornEdge(seed),
    '--torn-fill': tornEdge(seed + 101),
  } as CSSProperties

  return <span aria-hidden="true" className={cn('sheet', className)} style={sheetStyle} />
}

export default TornSheet
