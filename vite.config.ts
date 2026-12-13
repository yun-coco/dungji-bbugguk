import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

/**
 * Cloudflare Pages production 브랜치(main) 빌드인지.
 * 운영 빌드만 운영 UTM 허용 목록을 쓰고, 로컬·Preview는 가상(beta) 목록을 쓴다.
 */
const isProductionBranch = process.env.CF_PAGES_BRANCH === 'main'

/** 운영 주소. Cloudflare Pages 프로젝트 이름(dungji-bbugguk)의 무료 pages.dev 주소다. */
const productionSiteUrl = 'https://dungji-bbugguk.pages.dev'

/**
 * 공유 미리보기·canonical에 넣을 사이트 주소.
 * 운영은 운영 주소, Preview는 Cloudflare가 주는 그 배포의 주소(CF_PAGES_URL)를 쓴다.
 * 그래야 Preview에서도 공유 이미지가 실제로 열려 미리보기를 시험할 수 있다.
 */
const siteUrl = isProductionBranch
  ? productionSiteUrl
  : (process.env.CF_PAGES_URL ?? productionSiteUrl)

/** HTML의 %SITE_URL%을 빌드 환경에 맞는 주소로 바꾸는 플러그인. */
const siteUrlPlugin = (): Plugin => ({
  name: 'site-url-html',
  transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', siteUrl),
})

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), siteUrlPlugin()],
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
