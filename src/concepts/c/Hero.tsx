import { heroCopy } from '@/constants/landingCopy'
import NoticeNest from './NoticeNest'

/**
 * Hero. 모바일은 글 → CTA → 안내 → 목업 순서, 768px부터 2열.
 * 신청 버튼은 모양만 있고 동작을 연결하지 않는다.
 */
function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="container hero__grid">
        <div className="hero__copy">
          <p className="hero__intro">{heroCopy.eyebrow}</p>
          <h1 id="hero-title" className="hero__title">
            {heroCopy.title.map((line) => (
              <span key={line} className="line">
                {line}{' '}
              </span>
            ))}
          </h1>
          <p className="hero__description">
            {heroCopy.description.map((line) => (
              <span key={line} className="line">
                {line}{' '}
              </span>
            ))}
          </p>
          <button type="button" className="cta">
            {heroCopy.cta}
          </button>
          <p className="hero__notice">{heroCopy.launchNotice}</p>
        </div>

        <NoticeNest />
      </div>
    </section>
  )
}

export default Hero
