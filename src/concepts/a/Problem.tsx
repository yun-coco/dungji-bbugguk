import { problemCopy } from '@/constants/landingCopy'

/**
 * 대학생이 속으로 하던 질문 3개를 말풍선으로 보여 준다. 모바일은 세로, 768px부터 3열이다.
 * 순서가 있는 단계가 아니므로 번호를 붙이지 않는다.
 * @returns Problem 섹션
 */
function Problem() {
  return (
    <section className="bg-mist">
      <div className="mx-auto w-full max-w-300 px-5 py-16 md:px-8 md:py-20 lg:px-10 lg:py-24">
        <h2 className="text-center font-display text-[1.75rem] leading-[1.35] text-ink md:text-left md:text-4xl lg:text-[2.5rem]">
          {problemCopy.title.map((line) => (
            <span key={line} className="block">
              {line}{' '}
            </span>
          ))}
        </h2>
        <ul className="mt-8 grid gap-3 md:mt-10 md:grid-cols-3 md:gap-4 lg:mt-12 lg:gap-6">
          {problemCopy.items.map((item) => (
            <li
              key={item.question}
              className="relative rounded-3xl rounded-bl-none bg-white p-4 before:absolute before:bottom-0 before:-left-2.5 before:h-5 before:w-2.5 before:bg-white before:[clip-path:polygon(100%_0,100%_100%,0_100%)] md:p-5 lg:p-6"
            >
              <h3 className="font-display text-xl leading-[1.4] text-balance text-forest lg:text-2xl">
                {item.question}
              </h3>
              <p className="mt-3 text-[0.9375rem] leading-[1.7] text-balance text-moss lg:text-base">
                {item.answer.map((line) => (
                  <span key={line} className="block">
                    {line}{' '}
                  </span>
                ))}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default Problem
