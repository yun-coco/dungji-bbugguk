import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Wanted Sans(SIL OFL 1.1). 외부 서버에 요청하지 않고 사이트에 함께 담는다.
import 'wanted-sans/fonts/webfonts/variable/split/WantedSansVariable.css'
import '@/styles/globals.css'
import App from '@/App'

const rootElement = document.getElementById('root')

if (!rootElement) {
  throw new Error('#root 요소를 찾을 수 없습니다.')
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
