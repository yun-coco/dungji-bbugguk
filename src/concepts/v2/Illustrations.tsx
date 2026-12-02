/** Problem 카드 그림. 외곽선 없이 평평한 색 면과 마름모 반짝이로 직접 그린 장식용 SVG다. */

const ink = '#241408'
const orange = '#fc9146'
const orangeDeep = '#d56a22'
const yellow = '#fdd362'
const yellowPale = '#fff0c2'
const yellowDeep = '#f4bf3c'
const green = '#6aca6f'
const greenDeep = '#2f7f3a'
const greenShade = '#4fb057'
const gray = '#efebe8'
const white = '#ffffff'

interface IllustrationProps {
  className?: string
}

/**
 * 마름모 반짝이 하나를 그린다.
 * @param props 중심 좌표, 중심에서 꼭짓점까지 길이, 색
 * @returns SVG path
 */
function Sparkle({ x, y, r, fill = white }: { x: number; y: number; r: number; fill?: string }) {
  return <path d={`M${x} ${y - r}l${r} ${r}-${r} ${r}-${r}-${r}Z`} fill={fill} />
}

/**
 * 달력과 시계. "모집 공고가 언제 올라오는지"를 그린다.
 * @param props.className 크기를 정하는 class
 * @returns 장식용 SVG
 */
export function CalendarArt({ className }: IllustrationProps) {
  return (
    <svg viewBox="0 0 168 136" className={className} aria-hidden="true" focusable="false">
      <rect x="14" y="24" width="112" height="102" rx="16" fill={white} />
      <path d="M14 54V40a16 16 0 0 1 16-16h80a16 16 0 0 1 16 16v14Z" fill={yellow} />
      <g fill={orangeDeep}>
        <rect x="39" y="12" width="10" height="24" rx="5" />
        <rect x="91" y="12" width="10" height="24" rx="5" />
      </g>
      <g fill={gray}>
        <rect x="28" y="68" width="18" height="16" rx="5" />
        <rect x="52" y="68" width="18" height="16" rx="5" />
        <rect x="28" y="94" width="18" height="16" rx="5" />
        <rect x="52" y="94" width="18" height="16" rx="5" />
      </g>
      <rect x="76" y="68" width="18" height="16" rx="5" fill={green} />
      <circle cx="126" cy="98" r="33" fill={yellow} />
      <circle cx="126" cy="98" r="24" fill={white} />
      <g fill={ink}>
        <rect x="123" y="80" width="6" height="21" rx="3" />
        <rect x="123" y="95" width="18" height="6" rx="3" />
      </g>
      <Sparkle x={150} y={34} r={10} />
      <Sparkle x={134} y={14} r={5} />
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
      <rect x="30" y="120" width="128" height="10" rx="5" fill={greenShade} />
      <path d="M48 124V26a18 18 0 0 1 18-18h56a18 18 0 0 1 18 18v98Z" fill={white} />
      <path d="M58 124V28a10 10 0 0 1 10-10h52a10 10 0 0 1 10 10v96Z" fill={greenDeep} />
      <path d="m58 22 54 12v98l-54-8Z" fill={yellow} />
      <g fill={yellowDeep}>
        <path d="m68 36 32 7v28l-32-5Z" />
        <path d="m68 80 32 4v34l-32-5Z" />
      </g>
      <circle cx="104" cy="80" r="5" fill={orangeDeep} />
      <g fill={white}>
        <rect x="18" y="47" width="22" height="8" rx="4" transform="rotate(24 29 51)" />
        <rect x="12" y="68" width="24" height="8" rx="4" />
        <rect x="18" y="89" width="22" height="8" rx="4" transform="rotate(-24 29 93)" />
      </g>
      <Sparkle x={154} y={40} r={9} />
      <Sparkle x={152} y={14} r={5} />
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
  const pins = [
    { x: 36, y: 92, fill: orange },
    { x: 84, y: 76, fill: green },
    { x: 132, y: 62, fill: orangeDeep },
  ]

  return (
    <svg viewBox="0 0 168 136" className={className} aria-hidden="true" focusable="false">
      <path d="m12 50 48-14v80l-48 14Z" fill={white} />
      <path d="m60 36 48 14v80l-48-14Z" fill={yellowPale} />
      <path d="m108 50 48-14v80l-48 14Z" fill={white} />
      <g fill={green} opacity="0.4">
        <path d="m68 90 30 9v20l-30-9Z" />
        <path d="m120 84 26-8v22l-26 8Z" />
        <path d="m22 56 26-8v14l-26 8Z" />
      </g>
      <g fill={orangeDeep}>
        <Sparkle x={50} y={102} r={4} fill={orangeDeep} />
        <Sparkle x={62} y={92} r={4} fill={orangeDeep} />
        <Sparkle x={100} y={78} r={4} fill={orangeDeep} />
        <Sparkle x={114} y={70} r={4} fill={orangeDeep} />
      </g>
      {pins.map(({ x, y, fill }) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <ellipse rx="10" ry="3" fill={ink} opacity="0.12" />
          <path d={pin} fill={fill} />
          <circle cy="-26" r="6" fill={white} />
        </g>
      ))}
      <Sparkle x={30} y={22} r={9} />
      <Sparkle x={86} y={12} r={5} />
    </svg>
  )
}
