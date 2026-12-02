import type { CSSProperties } from 'react'
import { problemCopy } from '@/constants/landingCopy'
import { tornTop } from './tornEdge'

const bandStyle = {
  '--torn-band': tornTop(131),
  '--torn-band-fringe': tornTop(137),
} as CSSProperties

/**
 * Problem. 겪는 상황 3가지를 말풍선 질문과 설명으로 보여 준다. 모바일 세로, 768px부터 3열.
 */
function Problem() {
  return (
    <section className="problem" aria-labelledby="problem-title" style={bandStyle}>
      <div className="container">
        <h2 id="problem-title" className="problem__title">
          {problemCopy.title.map((line) => (
            <span key={line} className="line">
              {line}{' '}
            </span>
          ))}
        </h2>

        <ul className="problem__list">
          {problemCopy.items.map((item) => (
            <li key={item.question} className="problem__item">
              <div className="bubble">
                <h3 className="problem__question">{item.question}</h3>
              </div>
              <p className="problem__answer">
                {item.answer.map((line) => (
                  <span key={line} className="line">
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
