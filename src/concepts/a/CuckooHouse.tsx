import { House, School, type LucideIcon } from 'lucide-react'
import { heroCopy } from '@/constants/landingCopy'

/** 알림 카드 순서(기숙사, 쉐어하우스)에 맞춘 아이콘 */
const cardIcons: LucideIcon[] = [School, House]

/**
 * 뻐꾸기시계의 지붕, 열린 문, 우는 뻐꾸기를 그린 장식 그림.
 * @returns 화면 읽기 프로그램에서 숨긴 SVG
 */
function ClockRoof() {
  return (
    <svg viewBox="0 0 400 180" className="block w-full" aria-hidden="true">
      <path d="M200 22 364 150v30H36v-30Z" className="fill-nest" />
      <path
        d="M18 163 200 21l182 142"
        fill="none"
        strokeWidth="26"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-roof"
      />

      {/* 문틀과 양쪽으로 열린 문짝 */}
      <path
        d="M164 160v-48a36 36 0 0 1 72 0v48Z"
        strokeWidth="5"
        className="fill-forest stroke-dew"
      />
      <path d="m161 112-25-10v66l25-8Z" className="fill-roof" />
      <path d="m239 112 25-10v66l-25-8Z" className="fill-roof" />

      <g className="cuckooBird">
        <path d="m178 146-20 12 4-20Z" className="fill-egg" />
        <ellipse cx="196" cy="138" rx="25" ry="22" className="fill-egg" />
        <circle cx="207" cy="118" r="17" className="fill-egg" />
        <path d="M181 136q14-6 26 8-18 11-26-8Z" className="fill-white" />
        <circle cx="211" cy="114" r="3.5" className="fill-ink" />
        <path d="m221 111 18 3-17 5Z" className="fill-yolk" />
        <path d="m220 123 15 8-19-1Z" className="fill-yolk" />
      </g>

      <rect x="150" y="158" width="100" height="10" rx="5" className="fill-dew" />

      <path
        d="m252 94 12-9m-6 24 17-2m-11 18 13 7"
        fill="none"
        strokeWidth="5"
        strokeLinecap="round"
        className="cuckooCall stroke-dew"
      />
    </svg>
  )
}

/**
 * 시계추 솔방울 하나.
 * @param props.x 사슬의 가로 위치
 * @param props.y 솔방울 윗부분의 세로 위치
 * @returns 사슬과 솔방울 SVG 묶음
 */
function Pinecone({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <path d={`M0 0V${y}`} strokeWidth="4" strokeDasharray="7 3" className="stroke-dew" />
      <g transform={`translate(0 ${y})`}>
        <path d="M0 0c20 4 22 32 0 52-22-20-20-48 0-52Z" className="fill-dew" />
        <path
          d="M-13 16q13 12 26 0M-13 28q13 12 26 0M-8 39q8 8 16 0"
          fill="none"
          strokeWidth="3"
          strokeLinecap="round"
          className="stroke-forest"
        />
      </g>
    </g>
  )
}

/**
 * 뻐꾸기시계 집 안에 알림 카드 2개를 담은 정적 목업.
 * @returns Hero 오른쪽(모바일은 아래) 목업
 */
function CuckooHouse() {
  return (
    <div className="mx-auto w-full max-w-90 md:max-w-115">
      <ClockRoof />
      <ul className="mx-[9%] -mt-px flex flex-col gap-3 rounded-b-3xl bg-nest px-3 pt-3 pb-3 md:gap-4 lg:gap-6 lg:px-5 lg:pb-5">
        {heroCopy.mockupCards.map((card, index) => {
          const Icon = cardIcons[index] ?? House

          return (
            <li
              key={card.title}
              className="flex items-start gap-3 rounded-2xl bg-white p-4 text-left md:p-5 lg:p-6"
            >
              <span className="hidden size-9 shrink-0 place-items-center rounded-full bg-dew text-forest min-[390px]:grid">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 text-balance">
                <p className="text-[0.9375rem] leading-snug font-extrabold text-ink lg:text-base">
                  {card.title}
                </p>
                <p className="mt-1 text-sm leading-normal text-moss">{card.body}</p>
              </div>
            </li>
          )
        })}
      </ul>
      <svg viewBox="0 0 400 130" className="block w-full" aria-hidden="true">
        <Pinecone x={142} y={34} />
        <Pinecone x={258} y={70} />
      </svg>
    </div>
  )
}

export default CuckooHouse
