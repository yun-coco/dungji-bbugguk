import { expect, test } from '@playwright/test'

const tallyScript = `
  let closePopup
  window.Tally = {
    openPopup(formId, options) {
      const popup = document.createElement('dialog')
      popup.setAttribute('aria-label', '무료 출시 알림 신청')
      popup.dataset.formId = formId
      popup.dataset.ctaSource = options.hiddenFields.cta_source
      popup.style.maxWidth = 'calc(100% - 32px)'
      popup.innerHTML = '<form><button type="submit">무료 출시 알림 신청하기</button></form>' +
        '<button type="button">신청 창 닫기</button>'
      document.body.append(popup)
      closePopup = () => {
        popup.close()
        popup.remove()
        options.onClose()
      }
      popup.querySelector('button[type=button]').addEventListener('click', closePopup)
      popup.querySelector('form').addEventListener('submit', (event) => {
        event.preventDefault()
        options.onSubmit({ id: crypto.randomUUID() })
        const heading = document.createElement('h2')
        heading.textContent = '신청이 완료되었어요!'
        event.currentTarget.replaceWith(heading)
      })
      popup.showModal()
      queueMicrotask(options.onOpen)
    },
    closePopup() { closePopup?.() },
  }
`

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
  test(`${viewport.name}: 랜딩, CTA, 모의 신청 및 재신청`, async ({ page, baseURL }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height })
    await page.route('**/*', (route) => {
      const url = route.request().url()
      if (url === 'https://tally.so/widgets/embed.js') {
        return route.fulfill({ contentType: 'text/javascript', body: tallyScript })
      }
      return new URL(url).origin === baseURL ? route.continue() : route.abort()
    })

    const response = await page.goto('/')

    expect(response?.ok()).toBe(true)
    await expect(page.getByRole('main')).toBeAttached()

    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }))

    expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth)

    const main = page.getByRole('main')
    const sections = await main.locator(':scope > section').all()
    expect(sections).toHaveLength(6)
    for (const section of sections) {
      await expect(section.getByRole('heading').first()).toBeVisible()
    }

    const hero = sections[0].locator('[data-signup-cta]')
    const bottom = sections[5].locator('[data-signup-cta]')
    const sticky = page.locator('[data-signup-cta]').nth(2)
    const popup = page.getByRole('dialog', { name: '무료 출시 알림 신청' })

    await hero.scrollIntoViewIfNeeded()
    await expect(hero).toBeInViewport()
    await expect(sticky).toBeHidden()

    for (const [source, cta] of [
      ['hero', hero],
      ['sticky', sticky],
      ['bottom', bottom],
    ] as const) {
      if (source === 'sticky') {
        await sections[2].getByRole('heading').first().scrollIntoViewIfNeeded()
        await expect(hero).not.toBeInViewport()
        await expect(bottom).not.toBeInViewport()
      } else {
        await cta.scrollIntoViewIfNeeded()
        await expect(sticky).toBeHidden()
      }
      await expect(cta).toBeInViewport()
      await cta.click()
      await expect(popup).toBeVisible()
      await expect(popup).toHaveAttribute('data-form-id', 'd24-mock-form')
      await expect(popup).toHaveAttribute('data-cta-source', source)
      await expect(sticky).toBeHidden()
      await popup.getByRole('button', { name: '무료 출시 알림 신청하기' }).click()
      await expect(popup.getByRole('heading', { name: '신청이 완료되었어요!' })).toBeVisible()
      await popup.getByRole('button', { name: '신청 창 닫기' }).click()
      await expect(popup).toBeHidden()
      await expect(cta).toBeFocused()
      if (source === 'sticky') await expect(sticky).toBeVisible()
    }

    await page.reload()
    await hero.click()
    await expect(popup).toBeVisible()
    await popup.getByRole('button', { name: '무료 출시 알림 신청하기' }).click()
    await expect(popup.getByRole('heading', { name: '신청이 완료되었어요!' })).toBeVisible()
  })
}
