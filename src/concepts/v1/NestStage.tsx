import logo from '../shared/logo.png'

/**
 * Hero의 3D 무대. 둥지에 앉은 로고 병아리를 두 겹의 둥근 받침 위에 올린다.
 * 장식이므로 보조 기술에서 숨긴다.
 */
export default function NestStage() {
  return (
    <svg viewBox="20 40 380 340" className="block w-full" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="v1Shadow">
          <stop offset="0" stopColor="#462811" stopOpacity="0.22" />
          <stop offset="0.6" stopColor="#462811" stopOpacity="0.1" />
          <stop offset="1" stopColor="#462811" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="v1BaseSide" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#ee7d30" />
          <stop offset="0.28" stopColor="#ffa766" />
          <stop offset="1" stopColor="#d96a22" />
        </linearGradient>
        <linearGradient id="v1BaseTop" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#ffc596" />
          <stop offset="1" stopColor="#fc9146" />
        </linearGradient>
        <linearGradient id="v1PlateSide" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#eadfd3" />
          <stop offset="0.28" stopColor="#fffaf3" />
          <stop offset="1" stopColor="#ddcfc0" />
        </linearGradient>
        <linearGradient id="v1PlateTop" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#f6efe7" />
          <stop offset="1" stopColor="#ffffff" />
        </linearGradient>
      </defs>

      <ellipse cx="210" cy="346" rx="192" ry="34" fill="url(#v1Shadow)" />

      <path d="M34 292v24a176 46 0 0 0 352 0v-24z" fill="url(#v1BaseSide)" />
      <ellipse cx="210" cy="292" rx="176" ry="46" fill="url(#v1BaseTop)" />

      <ellipse cx="210" cy="296" rx="150" ry="34" fill="url(#v1Shadow)" />
      <path d="M70 264v20a140 36 0 0 0 280 0v-20z" fill="url(#v1PlateSide)" />
      <ellipse cx="210" cy="264" rx="140" ry="36" fill="url(#v1PlateTop)" />

      <ellipse cx="210" cy="274" rx="118" ry="22" fill="url(#v1Shadow)" />
      <image href={logo} x="70" y="30" width="280" height="280" />
    </svg>
  )
}
