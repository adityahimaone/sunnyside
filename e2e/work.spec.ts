import { expect, test, type Page } from '@playwright/test'

import { STOPS } from '../features/landing-page/machines/model/views'

/** The two machines, on the landing page itself. */
async function at(page: Page, screens: number) {
  for (let i = 0; i < 2; i++) {
    await page.evaluate(
      (screens) =>
        window.scrollTo({
          top:
            document.getElementById('work')!.getBoundingClientRect().top +
            window.scrollY +
            screens * window.innerHeight,
          behavior: 'instant',
        }),
      screens,
    )
    await page.waitForTimeout(500)
  }
}
async function open(page: Page, screens: number, mode = 'live') {
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  await page.waitForSelector('#contact [data-ready="true"]', {
    state: 'attached',
  })
  await at(page, screens)
  await page.waitForSelector(`#work [data-mode="${mode}"]`, { timeout: 25_000 })
  await page.waitForTimeout(900)
}

test('buy a CD: press, take, open, and back to the shelf', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 860 })
  await open(page, STOPS.discs)
  await page.locator('#work a[aria-label^="B2,"]').click()
  await page.getByRole('button', { name: /Push the flap/ }).click()
  const popup = page.getByRole('dialog')
  await expect(popup.getByRole('link', { name: /Read the notes/ })).toBeVisible(
    { timeout: 8000 },
  )
  expect(new URL(page.url()).pathname).toBe('/')
  await page.keyboard.press('Escape')
  await expect(popup).toHaveCount(0)
})

test('the keyboard can buy, and focus never moves the page', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 860 })
  await open(page, STOPS.discs)
  const disc = page.locator('#work a[aria-label^="A1,"]')
  const before = await page.evaluate(() => scrollY)
  await disc.focus()
  expect(await page.evaluate(() => scrollY)).toBe(before)
  await page.keyboard.press('Enter')
  const flap = page.getByRole('button', { name: /Push the flap/ })
  await expect(flap).toBeFocused({ timeout: 8000 })
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog')).toBeVisible({ timeout: 8000 })
  await page.keyboard.press('Escape')
  await expect(disc).toBeFocused()
})

for (const [width, height] of [
  [1440, 860],
  [390, 844],
]) {
  test(`turn a handle and open the capsule at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await open(page, STOPS.capsules)
    await page.getByRole('button', { name: /handle of the Street/ }).click()
    await page
      .getByRole('button', { name: /Open the door/ })
      .click({ timeout: 10_000 })
    await expect(page.getByRole('dialog')).toBeVisible({ timeout: 8000 })
    await expect(
      page.locator('#slip-title, [role="dialog"] h2, dialog h2').first(),
    ).toBeVisible()
    await page.keyboard.press('Escape')
    // What was taken starts the message on the slip.
    await page.evaluate(() =>
      window.scrollTo({
        top:
          document.getElementById('contact')!.getBoundingClientRect().top +
          window.scrollY +
          window.innerHeight * 1.35,
        behavior: 'instant',
      }),
    )
    await page.getByRole('button', { name: 'Just say hi' }).click()
    await expect(page.locator('#contact')).toContainText('I was looking at')
  })
}

test('the whole collection is a list of links from the start', async ({
  page,
}) => {
  await open(page, STOPS.capsules)
  await page.getByRole('button', { name: /^All \d+ systems/ }).click()
  expect(
    await page.getByRole('dialog').getByRole('link').count(),
  ).toBeGreaterThanOrEqual(27)
})

test('without WebGL there is a shelf and four cards', async ({ page }) => {
  await page.addInitScript(() => {
    const real = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      kind: string,
      ...rest: unknown[]
    ) {
      return /webgl/.test(kind)
        ? null
        : (real as (...a: unknown[]) => unknown).call(this, kind, ...rest)
    } as typeof real
  })
  await open(page, STOPS.discs, 'flat')
  await expect(page.locator('#work a[aria-label^="A1,"]')).toBeVisible()
  await page.locator('#work a[aria-label^="A1,"]').click()
  await expect(page.getByRole('dialog')).toBeVisible({ timeout: 8000 })
  await page.keyboard.press('Escape')
  await at(page, STOPS.capsules)
  await page.getByRole('button', { name: /handle of the Glass/ }).click()
  await expect(page.getByRole('dialog')).toBeVisible({ timeout: 8000 })
})
