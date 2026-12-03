import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './concept.css'
import Concept from './Concept'

const rootElement = document.getElementById('root')

if (!rootElement) {
  throw new Error('#root 요소를 찾을 수 없습니다.')
}

createRoot(rootElement).render(
  <StrictMode>
    <Concept />
  </StrictMode>,
)
