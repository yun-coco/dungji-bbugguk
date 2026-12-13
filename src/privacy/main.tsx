import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// 랜딩과 같은 글꼴·토큰을 쓴다.
import 'wanted-sans/fonts/webfonts/variable/split/WantedSansVariable.css'
import '@/styles/globals.css'
import { PrivacyPage } from '@/privacy/PrivacyPage'

const rootElement = document.getElementById('root')

if (!rootElement) {
  throw new Error('#root 요소를 찾을 수 없습니다.')
}

createRoot(rootElement).render(
  <StrictMode>
    <PrivacyPage />
  </StrictMode>,
)
