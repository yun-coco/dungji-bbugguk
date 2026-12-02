/** Problem 카드 그림. 로고의 굵은 갈색 외곽선과 평평한 색을 따라 직접 그린 장식용 SVG다. */

const ink = '#462811'
const orange = '#fc9146'
const yellow = '#fdd362'
const green = '#6aca6f'
const white = '#ffffff'

interface IllustrationProps {
  className?: string
}

/**
 * 달력과 시계. "모집 공고가 언제 올라오는지"를 그린다.
 * @param props.className 크기를 정하는 class
 * @returns 장식용 SVG
 */
export function CalendarArt({ className }: IllustrationProps) {
  return (
    <svg viewBox="0 0 168 136" className={className} aria-hidden="true" focusable="false">
      <g stroke={ink} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="14" y="24" width="112" height="100" rx="18" fill={white} />
        <path d="M14 56V42a18 18 0 0 1 18-18h76a18 18 0 0 1 18 18v14Z" fill={yellow} />
        <path d="M44 14v20M96 14v20" fill="none" />
        <circle cx="126" cy="96" r="32" fill={white} />
        <path d="M126 78v18l13 9" fill="none" />
      </g>
      <g fill={ink} opacity="0.22">
        <rect x="30" y="70" width="16" height="14" rx="5" />
        <rect x="54" y="70" width="16" height="14" rx="5" />
        <rect x="30" y="94" width="16" height="14" rx="5" />
        <rect x="54" y="94" width="16" height="14" rx="5" />
      </g>
      <rect
        x="76"
        y="68"
        width="18"
        height="18"
        rx="6"
        fill={orange}
        stroke={ink}
        strokeWidth="4"
      />
    </svg>
  )
}

/**
 * 살짝 열린 방문과 두드리는 표시. "빈방이 있는지 하나하나 문의"를 그린다.
 * @param props.className 크기를 정하는 class
 * @returns 장식용 SVG
 */
export function DoorArt({ className }: IllustrationProps) {
  return (
    <svg viewBox="0 0 168 136" className={className} aria-hidden="true" focusable="false">
      <g stroke={ink} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M52 124V28a16 16 0 0 1 16-16h52a16 16 0 0 1 16 16v96Z" fill={ink} />
        <path d="M52 124V28a16 16 0 0 1 12-15.5L112 24v108Z" fill={orange} />
        <circle cx="97" cy="78" r="6" fill={white} />
        <path d="M34 124h20M138 124h18" fill="none" />
        <path d="M34 50 18 42M32 70H12M34 90l-16 8" fill="none" />
      </g>
    </svg>
  )
}

/**
 * 접힌 지도와 위치 핀. "흩어진 주거 정보를 찾아 헤맨 기억"을 그린다.
 * @param props.className 크기를 정하는 class
 * @returns 장식용 SVG
 */
export function MapArt({ className }: IllustrationProps) {
  const pin = 'M0 0c-9-10-15-17-15-26a15 15 0 0 1 30 0c0 9-6 16-15 26Z'

  return (
    <svg viewBox="0 0 168 136" className={className} aria-hidden="true" focusable="false">
      <g stroke={ink} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
        <path d="m12 50 48-14 48 14 48-14v80l-48 14-48-14-48 14Z" fill={white} />
        <path d="M60 36v80l48 14V50Z" fill={yellow} />
        <path
          d="M28 108c14-18 30 2 46-14s30 6 46-12 18-10 22-20"
          fill="none"
          strokeDasharray="1 12"
        />
        <g transform="translate(36 80)">
          <path d={pin} fill={orange} />
        </g>
        <g transform="translate(86 62)">
          <path d={pin} fill={green} />
        </g>
        <g transform="translate(136 48)">
          <path d={pin} fill={orange} />
        </g>
      </g>
      <g fill={white} stroke={ink} strokeWidth="3">
        <circle cx="36" cy="54" r="5" />
        <circle cx="86" cy="36" r="5" />
        <circle cx="136" cy="22" r="5" />
      </g>
    </svg>
  )
}
