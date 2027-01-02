import Svg, { Circle, Path } from 'react-native-svg'

import { colors, type ColorName } from '@/shared/theme/colors'

const icons = {
  back: { viewBox: 16, strokeWidth: 2, path: 'M10 3 5 8l5 5' },
  check: { viewBox: 16, strokeWidth: 2.2, path: 'm3 8.5 3.2 3L13 4.5' },
  close: { viewBox: 24, strokeWidth: 2.2, path: 'M6 6l12 12M18 6L6 18' },
  down: { viewBox: 12, strokeWidth: 1.8, path: 'M2.5 4.5 6 8l3.5-3.5' },
  menu: { viewBox: 24, strokeWidth: 2.2, path: 'M4 7h16M4 12h16M4 17h16' },
  remove: { viewBox: 16, strokeWidth: 2, path: 'm4 4 8 8M12 4l-8 8' },
  search: { viewBox: 24, strokeWidth: 2.4, path: 'm15.5 15.5 5 5' },
} as const

type IconProps = {
  name: keyof typeof icons
  size: number
  color?: ColorName
}

/** 시안의 선 아이콘. 뜻은 감싸는 버튼의 accessibilityLabel로 전한다. */
export function Icon({ name, size, color = 'ink' }: IconProps) {
  const { viewBox, strokeWidth, path } = icons[name]
  const stroke = colors[color]

  return (
    <Svg width={size} height={size} viewBox={`0 0 ${viewBox} ${viewBox}`} fill="none">
      {name === 'search' && (
        <Circle cx={10.5} cy={10.5} r={6.5} stroke={stroke} strokeWidth={strokeWidth} />
      )}
      <Path
        d={path}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  )
}
