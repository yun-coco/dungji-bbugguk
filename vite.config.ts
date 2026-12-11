import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

/**
 * Cloudflare Pages production 브랜치(main) 빌드인지.
 * 운영 빌드만 운영 UTM 허용 목록을 쓰고, 로컬·Preview는 가상(beta) 목록을 쓴다.
 */
const isProductionBranch = process.env.CF_PAGES_BRANCH === 'main'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  define: {
    __UTM_ALLOWLIST__: JSON.stringify(isProductionBranch ? 'production' : 'beta'),
  },
  input: {
    main: path.resolve(import.meta.dirname, 'index.html'),
    privacy: path.resolve(import.meta.dirname, 'privacy.html'),
  },
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
})
