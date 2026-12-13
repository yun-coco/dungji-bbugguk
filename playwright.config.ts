import { defineConfig, devices } from '@playwright/test'

const port = 4173
const baseURL = `http://localhost:${port}`
const isCI = Boolean(process.env.CI)

/**
 * E2E는 production 빌드를 vite preview로 띄워 Chromium·WebKit에서 확인한다.
 * 신청 흐름은 가상 폼 ID와 가로챈 Tally 스크립트로 검증한다.
 */
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: isCI ? 2 : undefined,
  reporter: isCI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL,
    headless: true,
    trace: 'on-first-retry',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
  webServer: {
    command: `pnpm exec vite build && pnpm exec vite preview --port ${port} --strictPort`,
    url: baseURL,
    env: {
      VITE_TALLY_FORM_ID: 'd24-mock-form',
      VITE_GA_MEASUREMENT_ID: '',
      VITE_AMPLITUDE_API_KEY: '',
    },
    reuseExistingServer: false,
    timeout: 120_000,
  },
})
