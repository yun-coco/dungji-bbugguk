import { heroCopy } from '@/constants/landingCopy'
import CuckooHouse from './CuckooHouse'

/**
 * 첫 화면. 모바일은 가운데 한 줄 흐름, 768px부터 글·버튼(왼쪽)과 목업(오른쪽) 2열이다.
 * 신청 버튼은 모양만 있고 동작을 연결하지 않는다.
 * @returns Hero 섹션
 */
function Hero() {
  return (
    <section className="bg-forest text-white">
      <div className="mx-auto grid w-full max-w-300 items-center gap-12 px-5 py-16 md:grid-cols-[1.15fr_1fr] md:gap-8 md:px-8 md:py-20 lg:gap-12 lg:px-10 lg:py-24">
        <div className="flex min-w-0 flex-col items-center text-center md:items-start md:text-left">
          <p className="text-base font-bold text-dew lg:text-lg">{heroCopy.eyebrow}</p>
          <h1 className="mt-4 font-display text-[clamp(1.75rem,8.4vw,2.5rem)] leading-[1.3] md:text-[2.25rem] lg:text-5xl xl:text-[3.5rem]">
            {heroCopy.title.map((line) => (
              <span key={line} className="block">
                {line}{' '}
              </span>
            ))}
          </h1>
          <p className="mt-5 text-[0.9375rem] leading-[1.7] text-dew min-[390px]:text-base lg:mt-6 lg:text-lg">
            {heroCopy.description.map((line) => (
              <span key={line} className="block">
                {line}{' '}
              </span>
            ))}
          </p>
          <button
            type="button"
            className="mt-8 min-h-12 w-full max-w-90 cursor-pointer rounded-full bg-yolk px-8 text-[1.0625rem] font-extrabold text-ink transition-colors hover:bg-[#ffe07a] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-white active:translate-y-px md:w-auto lg:min-h-14 lg:text-lg"
          >
            {heroCopy.cta}
          </button>
          <p className="mt-3 text-sm leading-normal text-dew">{heroCopy.launchNotice}</p>
        </div>
        <CuckooHouse />
      </div>
    </section>
  )
}

export default Hero
