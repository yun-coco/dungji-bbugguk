import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from '@/App'

describe('App', () => {
  it('main 영역을 렌더링한다', () => {
    render(<App />)

    expect(screen.getByRole('main')).toBeInTheDocument()
  })
})
