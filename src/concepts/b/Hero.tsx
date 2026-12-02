import type { CSSProperties } from 'react'
import { heroCopy } from '@/constants/landingCopy'
import Lines from './Lines'
import NestScene from './NestScene'

/**
 * 첫 화면 등장 순서를 CSS 변수로 넘긴다.
 * @param step 0부터 세는 순서
 */
function riseStep(step: number) {
  return { '--rise-step': step } as CSSProperties
}

/**
 * Hero. 모바일은 가운데 정렬 세로 배치, 768px부터 왼쪽 글·오른쪽 목업 2열이다.
 */
function Hero() {
  return (
    <section
      className="section hero hero--split flex min-h-svh flex-col justify-center py-16 md:py-20 lg:py-24"
      data-enter
      aria-labelledby="hero-title"
    >
      <div className="wrap">
        <div className="hero-text grid gap-6 md:grid-cols-[minmax(0,1fr)_calc((100%-264px)*5/12+96px)] md:items-start md:gap-8 lg:gap-12">
          <div className="text-center md:text-left">
            <p
              data-rise
              style={riseStep(0)}
              className="text-sky-muted mb-3 text-sm leading-normal font-medium lg:mb-4 lg:text-base"
            >
              {heroCopy.eyebrow}
            </p>
            <h1
              id="hero-title"
              data-rise
              style={riseStep(1)}
              className="text-[clamp(29px,8.4vw,36px)] leading-[1.22] font-medium tracking-[-0.03em] md:text-[34px] lg:text-[46px] xl:text-[54px]"
            >
              <Lines lines={heroCopy.title} />
            </h1>
            <p
              data-rise
              style={riseStep(2)}
              className="mt-4 text-base leading-[1.7] lg:mt-6 lg:text-lg"
            >
              <Lines lines={heroCopy.description} />
            </p>
            <div data-rise style={riseStep(3)} className="mt-6 lg:mt-8">
              <button
                type="button"
                className="btn btn--primary bg-action text-paper rounded-button h-12 w-full cursor-pointer px-6 text-base font-medium md:w-auto"
              >
                {heroCopy.cta}
              </button>
            </div>
            <p data-rise style={riseStep(4)} className="text-muted mt-3 text-sm leading-normal">
              {heroCopy.launchNotice}
            </p>
          </div>

          <div className="hero__art md:h-[min(44rem,calc(100svh-10rem))] md:min-h-[28rem] lg:h-[min(38rem,calc(100svh-12rem))] lg:min-h-[35rem]">
            <NestScene />
          </div>
        </div>
      </div>
    </section>
  )
}

export default Hero
