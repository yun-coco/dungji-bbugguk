import { problemCopy } from '@/constants/landingCopy'
import Lines from './Lines'
import ProblemVisual from './ProblemVisual'

/**
 * Problem. 모바일은 세로, 768px부터 3열이다.
 */
function Problem() {
  return (
    <section
      className="section bg-mist py-16 md:min-h-svh md:py-20 lg:py-24"
      aria-labelledby="problem-title"
    >
      <div className="wrap">
        <h2
          id="problem-title"
          className="text-[clamp(24px,6.7vw,26px)] leading-[1.3] font-medium tracking-[-0.03em] md:text-[28px] lg:text-[34px] lg:leading-[1.25] xl:text-[40px]"
        >
          <Lines lines={problemCopy.title} />
        </h2>

        <ul className="mt-8 grid gap-3 md:mt-12 md:grid-cols-3 md:gap-4 lg:gap-6">
          {problemCopy.items.map((item, index) => (
            <li
              key={item.question}
              className="bg-paper rounded-card flex flex-col p-4 md:p-5 lg:p-6"
            >
              <ProblemVisual index={index} />
              <h3 className="mt-5 text-lg leading-snug font-medium tracking-[-0.02em] lg:text-xl">
                {item.question}
              </h3>
              <p className="mt-2 text-base leading-[1.65]">
                <Lines lines={item.answer} />
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default Problem
