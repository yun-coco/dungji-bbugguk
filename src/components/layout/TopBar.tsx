import logo from '@/assets/logo-3d.webp'
import { Container } from '@/components/layout/Section'
import { serviceName } from '@/constants/landingCopy'

/** 상단 바: 작은 3D 로고와 서비스 이름. 높이 56/64/64이며 화면에 고정하지 않는다. */
export function TopBar() {
  return (
    <header className="h-14 border-b border-line bg-page md:h-16">
      <Container className="flex h-full items-center gap-2">
        {/* 로고는 장식이다. 서비스 이름은 옆의 글자가 알려 준다. */}
        <img src={logo} alt="" width={640} height={640} className="size-10" />
        <span className="text-lg font-extrabold tracking-[-0.02em]">{serviceName}</span>
      </Container>
    </header>
  )
}
