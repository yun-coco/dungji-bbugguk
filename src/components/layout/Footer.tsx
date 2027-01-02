import { Container } from '@/components/layout/Section'
import { TextLink } from '@/components/ui/text-link'
import { footerCopy } from '@/constants/landingCopy'

/** Footer: 모바일은 세로, 768부터 가로 배치. 낮은 화면에서는 고정 버튼 자리만큼 아래를 비운다. */
export function Footer() {
  return (
    <footer className="text-sm leading-[1.7] text-sub">
      <Container className="py-10 md:py-12 [@media(max-height:480px)]:pb-32">
        <div className="flex flex-col gap-6 md:flex-row md:justify-between">
          <div>
            <p>{footerCopy.tagline}</p>
          </div>
          <div className="flex flex-col items-start gap-1 md:items-end">
            <TextLink href={`mailto:${footerCopy.email}`} className="max-w-full wrap-anywhere">
              {footerCopy.email}
            </TextLink>
            {/* 개인정보 처리방침 페이지(privacy.html, D22) */}
            <TextLink href="/privacy">{footerCopy.privacy}</TextLink>
          </div>
        </div>
        <p className="mt-6">{footerCopy.copyright}</p>
      </Container>
    </footer>
  )
}
