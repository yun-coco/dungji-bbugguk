import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

/**
 * Phase 2 Technical PoC 시험 페이지(/poc/...)를 빌드에 넣을지 정한다.
 * Cloudflare Pages production 브랜치(main) 빌드에서는 넣지 않는다.
 * PoC 페이지는 Phase 6~7에서 실제 기능을 만든 뒤 삭제한다.
 */
const includePreviewOnlyPages = process.env.CF_PAGES_BRANCH !== 'main'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  input: {
    main: path.resolve(import.meta.dirname, 'index.html'),
    ...(includePreviewOnlyPages && {
      pocTally: path.resolve(import.meta.dirname, 'poc/tally/index.html'),
      pocAnalytics: path.resolve(import.meta.dirname, 'poc/analytics/index.html'),
    }),
  },
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
})
