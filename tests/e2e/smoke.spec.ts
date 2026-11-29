import { expect, test } from '@playwright/test'

/** TEST_PLAN 반응형 자동화의 필수 viewport와 breakpoint 경계값 */
const viewports = [
  { name: 'mobile-min 320x568', width: 320, height: 568 },
  { name: 'mobile 390x844', width: 390, height: 844 },
  { name: 'tablet 768x1024', width: 768, height: 1024 },
  { name: 'desktop 1440x900', width: 1440, height: 900 },
  { name: 'breakpoint 767', width: 767, height: 900 },
  { name: 'breakpoint 768', width: 768, height: 900 },
  { name: 'breakpoint 1023', width: 1023, height: 900 },
  { name: 'breakpoint 1024', width: 1024, height: 900 },
]

for (const viewport of viewports) {
  test(`${viewport.name}: 페이지가 열리고 가로 overflow가 없다`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height })

    const response = await page.goto('/')

    expect(response?.ok()).toBe(true)
    await expect(page.getByRole('main')).toBeAttached()

    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }))

    expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth)
  })
}
